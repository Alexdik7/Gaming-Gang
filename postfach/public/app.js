"use strict";
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=t=>t?new Date(t).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
const clock=t=>t?new Date(t).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}):"";
function since(t){const m=Math.round((Date.now()-t)/60e3);return m<60?`${Math.max(m,1)} Min.`:m<1440?`${Math.round(m/60)} Std.`:m<2880?"1 Tag":`${Math.round(m/1440)} Tagen`}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const narrow=()=>matchMedia("(max-width:820px)").matches;
const canPush="serviceWorker" in navigator&&"PushManager" in window;
const cap=s=>s?s[0].toUpperCase()+s.slice(1):"";

let S=null,MAILS=[],TPL=[],CFG=null,booted=false;
const BODY={};                                   // id -> Text der E-Mail (geladen = eingeordnet)
const ui={tab:"now",who:"mine",st:"offen",q:"",id:null,fid:null,loading:null,tplId:null,busy:"",skip:[],gaps:{},edit:null,open:"",anim:true,party:false,ring:0,pushOff:false};
const cur=()=>MAILS.find(m=>m.id===(ui.tab==="now"?ui.fid:ui.id));
const mailUrl=id=>"/api/mails/"+encodeURIComponent(id);
const late=m=>m.status==="offen"&&m.needsReply!==false&&Date.now()-m.received>(S.remindHours||4)*3600e3;

function toast(msg,undo){const t=$("#toast");t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button class="small" id="undo">Rückgängig</button>':""}`;toast.fn=undo;
  t.classList.remove("on");void t.offsetWidth;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),undo?7000:4500)}

async function api(method,url,data){
  let r;
  try{r=await fetch(url,{method,headers:{"Content-Type":"application/json","X-Requested-With":"postfach"},body:data?JSON.stringify(data):undefined})}
  catch(e){throw new Error("Keine Verbindung zum Server.")}
  let j={};try{j=await r.json()}catch(e){}
  if(r.status===401&&url!=="/api/login"&&S){S=null;render()}
  if(!r.ok){const er=new Error(j.error||"Fehler "+r.status);er.status=r.status;throw er}
  return j;
}
async function loadMails(){const r=await api("GET","/api/mails"),old=Object.fromEntries(MAILS.map(m=>[m.id,m]));
  MAILS=r.mails.map(m=>Object.assign(old[m.id]?{draft:old[m.id].draft}:{},m));if(S)S.status=r.status}
function keep(m){const i=MAILS.findIndex(x=>x.id===m.id);const l=Object.assign({},m,{hasDraft:!!m.draft});if(i<0)MAILS.push(l);else MAILS[i]=Object.assign(MAILS[i],l)}

/* ---------- Der Assistent wählt die nächste E-Mail ---------- */
const mineOrFree=m=>m.owner===S.me.name||!m.owner;
function queue(){
  const rank=m=>ui.skip.includes(m.id)?10+ui.skip.indexOf(m.id):late(m)?0:m.owner===S.me.name?1:2;
  return MAILS.filter(m=>m.status==="offen"&&!m.outlookDraft&&mineOrFree(m)).sort((a,b)=>rank(a)-rank(b)||a.received-b.received);
}
const waiting=()=>MAILS.filter(m=>m.status==="offen"&&m.outlookDraft&&(mineOrFree(m)||m.draftUser===S.me.name));
function doneToday(){const d=new Date().setHours(0,0,0,0),me=S.me.name;
  return MAILS.filter(m=>(m.doneBy===me&&m.doneAt>=d)||(m.status==="offen"&&m.draftUser===me&&m.outlookDraft>=d)).length}
async function load(id){
  if(!id||id in BODY||ui.loading===id)return;
  ui.loading=id;render();
  try{const r=await api("GET",mailUrl(id));keep(r.mail);BODY[id]=r.body}catch(e){toast(e.message);if(ui.tab==="now")ui.skip.push(id);else ui.id=null}
  ui.loading=null;focus();render();
}
function focus(){
  if(!S||ui.tab!=="now")return;
  const q=queue(),id=q[0]?q[0].id:null;
  if(id!==ui.fid){ui.fid=id;ui.edit=null;ui.open="";ui.anim=true}
  if(id&&!(id in BODY)){if(!ui.loading)load(id)}
  else if(q[1]&&!(q[1].id in BODY)&&!ui.loading){const n=q[1].id;api("GET",mailUrl(n)).then(r=>{keep(r.mail);BODY[n]=r.body}).catch(()=>{})}
}

/* ---------- Lücken im Entwurf: jede „BITTE PRÜFEN“-Stelle wird ein Feld ---------- */
const GAP=/\[BITTE PRÜFEN:?\s*([^\]]*)\]/g;
function gapsOf(m){
  const src=m.draft||"";let g=ui.gaps[m.id];
  if(!g||g.src!==src){const labels=[...src.matchAll(GAP)].map(x=>x[1].trim()||"Angabe");g=ui.gaps[m.id]={src,labels,v:labels.map(()=>""),skip:labels.map(()=>false)}}
  return g;
}
const missing=m=>{const g=gapsOf(m);return g.labels.filter((_,i)=>!g.skip[i]&&!g.v[i].trim()).length};
function compose(m){const g=gapsOf(m);let i=0;
  return (m.draft||"").replace(GAP,all=>{const k=i++;return g.skip[k]?"":g.v[k].trim()||all}).replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n").replace(/ {2,}/g," ").trim()}
function letter(m){const g=gapsOf(m);let i=0,out="",last=0;const src=m.draft||"";
  for(const x of src.matchAll(GAP)){const k=i++;out+=esc(src.slice(last,x.index));last=x.index+x[0].length;
    out+=g.skip[k]?"":g.v[k].trim()?`<mark class="gap ok">${esc(g.v[k].trim())}</mark>`:`<mark class="gap" data-gap="${k}">${esc(g.labels[k])}</mark>`}
  return out+esc(src.slice(last))}
function syncLetter(){const m=cur();if(!m||!$("#letter"))return;$("#letter").innerHTML=letter(m);const p=$("#primary");if(p)p.innerHTML=primaryLabel(m);
  const g=gapsOf(m);document.querySelectorAll(".gapfield").forEach((el,i)=>el.classList.toggle("ok",g.skip[i]||!!g.v[i].trim()))}

/* ---------- Bausteine ---------- */
const fld=(label,name,val,attr)=>`<label for="f-${name}">${label}<input id="f-${name}" name="${name}" value="${esc(val||"")}" ${attr||""}></label>`;
const sel=(label,name,opts,val)=>`<label for="f-${name}">${label}<select id="f-${name}" name="${name}">${opts.map(([v,t])=>`<option value="${esc(v)}" ${v===val?"selected":""}>${esc(t)}</option>`).join("")}</select></label>`;
const WHO={patient:"Patient",plattform:"Plattform",arzt:"Praxis",lieferant:"Lieferant",sonstige:"Automatisch"};
function avatar(m){const n=(m.fromName||m.fromAddr||"?").replace(/^(Dr\.|Praxis)\s+/i,"").split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
  return `<span class="ava a-${esc(m.sender||"patient")}" aria-hidden="true">${esc(n)}</span>`}
function pill(m){
  if(m.status==="beantwortet")return '<span class="pill good">Beantwortet</span>';
  if(m.status==="irrelevant")return '<span class="pill">Nicht relevant</span>';
  if(m.outlookDraft)return '<span class="pill good">Liegt in Outlook</span>';
  return late(m)?`<span class="pill crit">Wartet seit ${since(m.received)}</span>`:`<span class="pill warn">Seit ${since(m.received)}</span>`;
}
function ring(done,total){const C=125.66,p=total?done/total:0,from=ui.ring;ui.ring=p;
  return `<div class="ring" role="img" aria-label="${done} von ${total} erledigt"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" class="track"/><circle cx="24" cy="24" r="20" class="bar" id="ringbar" data-to="${C*(1-p)}" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-from)}"/></svg><b>${done}<i>von ${total}</i></b></div>`}
function skeleton(m){return `<article class="card work sk" id="work"><div class="who">${avatar(m)}<div><b>${esc(m.fromName||m.fromAddr)}</b><span class="mute">${esc(m.subject)}</span></div></div>
  <p class="thinking"><span class="dots"><i></i><i></i><i></i></span> Ich lese die E-Mail und schreibe einen Entwurf …</p><div class="bone"></div><div class="bone w2"></div><div class="bone w3"></div></article>`}
function primaryLabel(m){const n=missing(m),more=ui.tab==="now"?" und weiter":"";
  if(ui.busy==="outlook")return '<span class="spin"></span> Wird abgelegt …';
  if(m.needsReply===false&&!m.draft)return "Keine Antwort nötig – abhaken"+more;
  if(n)return `Noch ${n} ${n===1?"Angabe":"Angaben"} ausfüllen`;
  return "Passt – in Outlook ablegen"+more}

/* ---------- Arbeitskarte: eine E-Mail von oben nach unten abarbeiten ---------- */
function work(m){
  if(!(m.id in BODY))return skeleton(m);
  const g=gapsOf(m),open=m.status==="offen",noReply=m.needsReply===false&&!m.draft,now=ui.tab==="now";
  const num=(l,v)=>v?`<button class="tag mono" data-act="copy" data-v="${esc(v)}" title="Tippen zum Kopieren">${l} ${esc(v)}</button>`:"";
  let h=`<article class="card work${ui.anim?" enter":""}" id="work">
    <div class="who">${avatar(m)}<div><b>${esc(m.fromName||m.fromAddr)}</b><span class="mute">${esc(WHO[m.sender]||"")}${m.sender?" · ":""}${fmt(m.received)}</span></div>${pill(m)}</div>
    <h2 class="subject">${esc(m.subject)}</h2>
    ${m.summary?`<p class="gist"><span class="eyebrow">Kurz gesagt</span>${esc(m.summary)}</p>`:""}
    <div class="tags"><span class="tag">${esc(S.topics[m.topic]||"Sonstiges")}</span>${num("Bestellung",m.orderNo)}${num("Sendung",m.trackingNo)}${m.dhl?`<span class="tag">DHL: ${esc(m.dhl.text)}</span>`:""}</div>
    <button class="fold" data-act="fold" data-v="orig" aria-expanded="${ui.open==="orig"}">Original-E-Mail ${ui.open==="orig"?"ausblenden":"lesen"}</button>
    ${ui.open==="orig"?`<div class="mailtext">${esc(BODY[m.id])}</div>`:""}`;
  if(!open)return h+`<p class="mute">${m.doneBy?`Erledigt von ${esc(m.doneBy)}, ${fmt(m.doneAt)}.`:""}</p><div class="row"><button data-act="status" data-v="offen">Wieder öffnen</button></div></article>`;
  if(m.aiError)h+=`<p class="banner">Die KI war nicht erreichbar, deshalb stammt der Entwurf aus der Vorlage. (${esc(m.aiError)})</p>`;
  if(m.outlookDraft)h+=`<p class="note">Ein Entwurf liegt seit ${fmt(m.outlookDraft)} in Outlook${m.draftUser?" (von "+esc(cap(m.draftUser))+")":""}. Dort nur noch senden, dann verschwindet die E-Mail hier von selbst.</p>`;
  if(noReply)h+='<p class="note">Das ist eine automatische Nachricht. Niemand muss darauf antworten.</p>';
  else{
    if(g.labels.length&&ui.edit!==m.id)h+=`<section class="check"><span class="eyebrow">Nur noch nachsehen</span><p class="hint">Was du einträgst, steht genau so in der Antwort.</p>${g.labels.map((l,i)=>`<div class="gapfield${g.skip[i]||g.v[i].trim()?" ok":""}">
        <label for="gap${i}">${esc(l)}</label><div class="row"><input id="gap${i}" data-gap="${i}" value="${esc(g.v[i])}" placeholder="${g.skip[i]?"wird weggelassen":"hier eintragen"}" ${g.skip[i]?"disabled":""} autocomplete="off">
        <button class="small ghost" data-act="skipgap" data-i="${i}">${g.skip[i]?"Doch eintragen":"Weglassen"}</button></div></div>`).join("")}</section>`;
    h+=`<section class="sheet"><div class="sheethead"><span class="eyebrow">${m.draftBy==="ki"?"Antwort – von der KI vorbereitet":"Antwort – aus eurer Vorlage"}</span>
        <button class="small ghost" data-act="edit">${ui.edit===m.id?"Fertig":"Text ändern"}</button></div>
      ${ui.busy==="redraft"?'<div class="bone"></div><div class="bone w2"></div><div class="bone w3"></div><div class="bone w2"></div>'
        :ui.edit===m.id?`<textarea id="draft" class="draft" aria-label="Antworttext">${esc(m.draft||"")}</textarea>`:`<div class="letter" id="letter">${letter(m)}</div>`}</section>
    <button class="fold" data-act="fold" data-v="alt" aria-expanded="${ui.open==="alt"}">Anders formulieren</button>
    ${ui.open==="alt"?`<div class="alt stack"><div class="chips">${["Kürzer","Herzlicher","Um Rückruf bitten","Alternative anbieten","Um Geduld bitten"].map(x=>`<button class="chip" data-act="redraft" data-hint="${x}">${x}</button>`).join("")}</div>
      <div class="row">${fld("Eigener Wunsch","hint","",'placeholder="z. B. auf die Feiertage hinweisen"')}<button data-act="redraft" class="end">Neu schreiben</button></div>
      <div class="row">${sel("Oder eine Vorlage einsetzen","tplpick",[["","– auswählen –"]].concat(TPL.map(t=>[t.id,t.title])),"")}</div></div>`:""}`;
  }
  h+=`<button class="pri big" id="primary" data-act="primary" ${ui.busy?"disabled":""}>${primaryLabel(m)}</button>
    ${noReply?"":'<p class="hint">Die App verschickt nichts. Der Entwurf landet in Outlook, dort drückst du nur noch auf Senden.</p>'}
    <div class="side">${now?'<button class="ghost" data-act="later">Später</button>':""}
      ${noReply?"":'<button class="ghost" data-act="status" data-v="irrelevant">Nicht relevant</button>'}
      <button class="ghost" data-act="status" data-v="beantwortet">Schon erledigt</button>
      <button class="ghost" data-act="fold" data-v="give" aria-expanded="${ui.open==="give"}">Weitergeben</button></div>
    ${ui.open==="give"?`<div class="chips give">${S.users.filter(u=>u.name!==m.owner).map(u=>`<button class="chip" data-act="give" data-v="${esc(u.name)}">${esc(cap(u.name))}${u.name===S.me.name?" (ich)":""}</button>`).join("")}${m.owner?'<button class="chip" data-act="give" data-v="">Zurück in den Posteingang</button>':""}</div>`:""}
  </article>`;
  return h;
}

/* ---------- Ansichten ---------- */
function vLogin(){
  return `<form class="card stack login enter" data-form="login"><p class="eyebrow">Postfach-Assistent</p><h2 class="hello">Willkommen zurück.</h2>
    <div class="row">${fld("Name","user","",'autocomplete="username" autocapitalize="none" required')}</div>
    <div class="row">${fld("Passwort","password","",'type="password" autocomplete="current-password" required')}</div>
    <button class="pri big">Anmelden</button></form>`;
}
function banner(){const st=S.status;
  return !st.quelle?'<p class="banner">Das Outlook-Postfach ist noch nicht verbunden. Die Verwaltung trägt die Zugangsdaten unter Einstellungen ein.</p>'
    :st.error?`<p class="banner">Der letzte Abgleich mit dem Postfach ist fehlgeschlagen: ${esc(st.error)}</p>`
    :st.quelle==="beispiel"?'<p class="note">Beispieldaten: Diese E-Mails sind erfunden und dienen nur zum Ausprobieren.</p>':""}
function vNow(){
  const q=queue(),w=waiting(),done=doneToday(),total=done+q.length,m=cur(),hr=new Date().getHours();
  const lateN=q.filter(late).length;
  const line=!q.length?(done?`Heute hast du ${done} ${done===1?"E-Mail":"E-Mails"} bearbeitet.`:"Im Moment wartet nichts auf dich.")
    :`${q.length===1?"Eine E-Mail wartet":q.length+" E-Mails warten"} auf dich${lateN?`, ${lateN===1?"eine davon":lateN+" davon"} schon zu lange`:""}. Ich zeige sie dir der Reihe nach.`;
  let h=banner()+`<div class="focus"><div class="greet"><div><h2 class="hello">${hr<11?"Guten Morgen":hr<18?"Guten Tag":"Guten Abend"}, ${esc(cap(S.me.name))}.</h2><p class="mute">${line}</p></div>${ring(done,total)}</div>`;
  if(canPush&&!ui.pushOff&&typeof Notification!=="undefined"&&Notification.permission==="default")
    h+='<div class="card nudge"><span>Soll sich dein Gerät melden, wenn eine neue E-Mail kommt oder eine zu lange liegt?</span><div class="row"><button class="small pri" data-act="push">Ja, einschalten</button><button class="small ghost" data-act="pushOff">Nicht jetzt</button></div></div>';
  if(m)h+=`<p class="count">E-Mail ${done+1} von ${total}${q.length>1?` · danach: ${esc(q[1].fromName||q[1].fromAddr)}`:""}</p>`+work(m);
  else h+=`<div class="card zero${ui.party?" party":""}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><path d="M25 41l10 10 20-22"/></svg>
      ${ui.party?'<div class="confetti" aria-hidden="true">'+Array.from({length:14},(_,i)=>`<i style="--x:${Math.round(Math.cos(i*.45)*120)}px;--y:${-70-(i*37)%90}px;--r:${i*53}deg;--d:${i*18}ms"></i>`).join("")+"</div>":""}
      <h2 class="hello">Alles erledigt.</h2><p class="mute">Sobald etwas Neues kommt, liegt es hier bereit${canPush?" und dein Gerät meldet sich":""}.</p></div>`;
  if(w.length)h+=`<section class="wait"><span class="eyebrow">In Outlook nur noch senden (${w.length})</span>${w.map(x=>`<button class="waitrow" data-act="show" data-id="${esc(x.id)}">${avatar(x)}<span><b>${esc(x.fromName||x.fromAddr)}</b><span class="mute">${esc(x.subject)} · abgelegt ${clock(x.outlookDraft)}</span></span></button>`).join("")}
      <p class="hint">Sobald die Antwort aus Outlook raus ist, verschwindet die E-Mail hier von selbst.</p></section>`;
  return h+"</div>";
}
function filtered(){
  const q=ui.q.toLowerCase();
  return MAILS.filter(m=>ui.who==="all"||(ui.who==="mine"?m.owner===S.me.name:!m.owner))
    .filter(m=>m.status===ui.st)
    .filter(m=>!q||[m.subject,m.fromName,m.fromAddr,m.orderNo,m.trackingNo,m.summary].join(" ").toLowerCase().includes(q))
    .sort((a,b)=>ui.st==="offen"?a.received-b.received:b.received-a.received);
}
function listItems(){
  return filtered().map((m,i)=>`<button class="card item${m.id===ui.id?" sel":""}" style="--i:${Math.min(i,10)}" data-act="open" data-id="${esc(m.id)}">
      ${avatar(m)}<span class="body"><span class="top"><b>${esc(m.fromName||m.fromAddr)}</b>${pill(m)}</span>
      <span>${esc(m.subject)}</span><span class="sub">${esc(m.summary||m.preview)}</span>
      <span class="mute">${m.topic?esc(S.topics[m.topic])+" · ":""}${m.owner?esc(cap(m.owner)):"noch bei niemandem"}</span></span>
    </button>`).join("")||'<p class="empty">Hier liegt gerade nichts.</p>';
}
function vAll(){
  const chip=(grp,k,t)=>`<button class="chip" data-act="${grp}" data-v="${k}" aria-pressed="${ui[grp]===k}">${t}</button>`,m=cur();
  return `${banner()}<div class="panes${ui.id?" detail":""}"><div class="pane list">
      <label for="q" class="search"><span class="vh">Suche</span><input id="q" type="search" placeholder="Suchen: Name, Betreff, Bestell- oder Sendungsnummer" value="${esc(ui.q)}"></label>
      <div class="chips">${chip("who","mine","Meine")+chip("who","none","Bei niemandem")+chip("who","all","Alle")}<span class="gapx"></span>${chip("st","offen","Offen")+chip("st","beantwortet","Beantwortet")+chip("st","irrelevant","Nicht relevant")}</div>
      <div class="stack" id="list">${listItems()}</div></div>
    <div class="pane view">${m?work(m):'<p class="empty">Wähle links eine E-Mail aus.</p>'}</div></div>`;
}
function vTpl(){
  const t=TPL.find(x=>x.id===ui.tplId)||{id:"",topic:"sonstiges",title:"",text:""};
  return `<div class="narrow">
    <p class="mute">Vorlagen geben Ton und Formulierungen vor. Die KI nutzt sie als Grundlage für ihre Entwürfe; ohne KI wird die Vorlage zum Thema direkt eingesetzt. Platzhalter: {name}, {bestellnummer}, {sendungsnummer}, {dhl_status}.</p>
    <div class="card stack">${TPL.map(x=>`<div class="user"><span><b>${esc(x.title)}</b> <span class="mute">${esc(S.topics[x.topic])}</span></span><button class="small" data-act="tplEdit" data-id="${x.id}">Bearbeiten</button></div>`).join("")}
      <button data-act="tplEdit" data-id="">Neue Vorlage</button></div>
    <form class="card stack" data-form="tpl"><h2>${t.id?"Vorlage bearbeiten":"Neue Vorlage"}</h2>
      <input type="hidden" name="id" value="${esc(t.id)}">
      <div class="row">${fld("Titel","title",t.title,"required")}${sel("Thema","topic",Object.entries(S.topics),t.topic)}</div>
      <label for="f-text">Text<textarea id="f-text" name="text" class="draft" required>${esc(t.text)}</textarea></label>
      <div class="row"><button class="pri">Vorlage speichern</button>${t.id?`<button type="button" data-act="tplDel" data-id="${t.id}">Löschen</button>`:""}</div>
    </form></div>`;
}
function vCfg(){
  let h=`<div class="narrow"><div class="card stack"><h2>Angemeldet als ${esc(cap(S.me.name))}</h2>
    <div class="row"><button data-act="logout">Abmelden</button><button data-act="sync">Postfach jetzt abgleichen</button></div>
    <p class="mute">Letzter Abgleich: ${S.status.lastSync?fmt(S.status.lastSync):"noch keiner"} · KI-Entwürfe: ${S.status.ki?"an":"aus (Vorlagen)"} · DHL-Status: ${S.status.dhl?"an":"aus"}</p></div>
  <div class="card stack"><h2>Mitteilungen</h2>
    ${canPush?`<p class="mute">Meldet neue E-Mails sofort und offene E-Mails nach der eingestellten Wartezeit, werktags zwischen 7 und 20 Uhr. Auf dem iPhone muss die App dafür über „Zum Home-Bildschirm“ installiert sein.</p>
      <button data-act="push">Mitteilungen auf diesem Gerät einschalten</button>`
      :'<p class="note">Dieses Gerät kann hier keine Mitteilungen empfangen. Auf dem iPhone: Seite in Safari öffnen, „Zum Home-Bildschirm“ wählen und die App von dort starten.</p>'}</div>
  <form class="card stack" data-form="pw"><h2>Passwort ändern</h2>
    <div class="row">${fld("Bisheriges Passwort","old","",'type="password" autocomplete="current-password" required')}</div>
    <div class="row">${fld("Neues Passwort (mindestens 10 Zeichen)","password","",'type="password" autocomplete="new-password" minlength="10" required')}</div>
    <button>Passwort speichern</button></form>`;
  if(S.me.role==="admin"&&CFG){const g=CFG,ph=set=>`placeholder="${set?"gespeichert – leer lassen zum Behalten":"noch nicht hinterlegt"}"`;
    h+=`<form class="stack" data-form="cfg">
    <div class="card stack"><h2>Outlook-Postfach</h2>
      <p class="mute">Diese Angaben bekommt ihr von der Person, die Microsoft 365 verwaltet (App-Registrierung mit dem Recht „Mail.ReadWrite“, beschränkt auf das gemeinsame Postfach).</p>
      <div class="row">${fld("Adresse des gemeinsamen Postfachs","mailbox",g.outlook.mailbox,'inputmode="email" autocapitalize="none"')}</div>
      <div class="row">${fld("Verzeichnis-ID (Tenant)","tenant",g.outlook.tenant,'autocapitalize="none"')}${fld("Anwendungs-ID (Client)","clientId",g.outlook.clientId,'autocapitalize="none"')}</div>
      <div class="row">${fld("Geheimer Schlüssel","secret","",'type="password" autocomplete="off" '+ph(g.outlook.secretSet))}</div></div>
    <div class="card stack"><h2>KI und DHL</h2>
      <div class="row">${fld("Schlüssel für die KI (Claude API)","aiKey","",'type="password" autocomplete="off" '+ph(g.aiKeySet))}</div>
      <div class="row">${fld("DHL-API-Schlüssel","dhlKey","",'type="password" autocomplete="off" '+ph(g.dhlKeySet))}</div></div>
    <div class="card stack"><h2>Erinnerungen und Hinweise</h2>
      <div class="row">${fld("Erinnern, wenn eine E-Mail länger offen ist als … Stunden","remindHours",g.remindHours,'type="number" min="1" max="72"')}</div>
      <label for="f-notes">Aktuelle Hinweise fürs Team (fließen in die Entwürfe ein, z. B. Lieferengpässe, Öffnungszeiten, Lieferzeiten)<textarea id="f-notes" name="notes">${esc(g.notes)}</textarea></label></div>
    <button class="pri">Einstellungen speichern</button></form>
    <div class="card stack"><h2>Konten</h2>
      ${S.users.map(u=>`<div class="user"><span><b>${esc(u.name)}</b> <span class="mute">${u.role==="admin"?"Verwaltung":"Mitarbeit"} · Outlook-Ordner „${esc(u.folder)}“</span></span>${u.name===S.me.name?"":`<button class="small" data-act="delUser" data-name="${esc(u.name)}">Löschen</button>`}</div>`).join("")}
      <form class="stack" data-form="user"><h3>Konto anlegen oder ändern</h3>
        <div class="row">${fld("Name","name","",'autocapitalize="none" autocomplete="off" required')}${sel("Rolle","role",[["user","Mitarbeit"],["admin","Verwaltung"]],"user")}</div>
        <div class="row">${fld("Name des Reiters (Ordners) in Outlook","folder","",'placeholder="leer = wie der Name"')}</div>
        <div class="row">${fld("Passwort (mindestens 10 Zeichen)","password","",'type="password" autocomplete="new-password" minlength="10"')}</div>
        <button>Konto speichern</button></form></div>`}
  return h+"</div>";
}
function render(){
  if(!booted)return;
  const logged=!!S,v=$("#view");
  $("#nav").hidden=!logged;
  if(!logged){v.innerHTML=vLogin();$("#back").hidden=true;$("#sync").textContent="";return}
  v.classList.toggle("anim",ui.anim);
  v.innerHTML={now:vNow,all:vAll,tpl:vTpl,cfg:vCfg}[ui.tab]();
  ui.anim=false;ui.party=false;
  $("#back").hidden=!(ui.tab==="all"&&ui.id&&narrow());
  $("#sync").innerHTML=S.status.lastSync?`<i class="live${S.status.error?" bad":""}"></i>Stand ${clock(S.status.lastSync)}`:"";
  for(const t of ["now","all","tpl","cfg"])$("#nav-"+t).setAttribute("aria-current",ui.tab===t?"page":"false");
  const n=queue().length,bd=$("#badge");bd.textContent=n||"";bd.hidden=!n;
  const rb=$("#ringbar");if(rb)requestAnimationFrame(()=>requestAnimationFrame(()=>rb.setAttribute("stroke-dashoffset",rb.dataset.to)));
}
async function boot(){const r=await api("GET","/api/state");S=r;await loadMails();TPL=(await api("GET","/api/templates")).templates;focus()}
const typing=()=>document.activeElement&&document.activeElement.matches("input,textarea,select");
function b64(s){const p="=".repeat((4-s.length%4)%4),raw=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(raw,c=>c.charCodeAt(0))}
// Karte mit Stempel hinausschieben, dann die nächste E-Mail zeigen
async function next(stamp){
  const c=$("#work");if(c&&!calm()){const st=document.createElement("div");st.className="stamp";st.textContent=stamp;document.body.append(st);c.classList.add("leave");await sleep(620);st.remove()}
  if(ui.tab==="now"){if(!queue().length)ui.party=true;ui.fid=null;focus();ui.anim=true;render();scrollTo({top:0,behavior:calm()?"auto":"smooth"})}
  else{ui.id=null;ui.anim=true;render()}
}
async function setStatus(m,v){
  const r=await api("PUT",mailUrl(m.id),{status:v});keep(r.mail);
  if(v==="offen"){ui.skip=ui.skip.filter(x=>x!==m.id);focus();ui.anim=true;render();return}
  toast(v==="irrelevant"?"Als nicht relevant abgehakt":"Als erledigt abgehakt",async()=>{try{await setStatus(m,"offen")}catch(e){toast(e.message)}});
  await next(v==="irrelevant"?"Nicht relevant":"Erledigt");
}

/* ---------- Ereignisse ---------- */
document.addEventListener("click",async e=>{
  if(e.target.id==="undo"){const f=toast.fn;$("#toast").classList.remove("on");if(f)f();return}
  const gm=e.target.closest("mark[data-gap]");if(gm){const i=$("#gap"+gm.dataset.gap);if(i)i.focus();return}
  const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act,m=cur();
  try{
    if(a==="tab"){ui.tab=b.dataset.tab;ui.anim=true;ui.open="";ui.edit=null;if(ui.tab==="cfg"&&S.me.role==="admin")CFG=(await api("GET","/api/settings")).settings;
      if(ui.tab==="now"||ui.tab==="all")await loadMails();focus();render();scrollTo(0,0)}
    else if(a==="back"){ui.id=null;ui.anim=true;render()}
    else if(a==="who"||a==="st"){ui[a]=b.dataset.v;ui.anim=true;render()}
    else if(a==="open"||a==="show"){ui.tab="all";ui.id=b.dataset.id;ui.open="";ui.edit=null;ui.anim=a==="show";
      if(a==="show"){ui.who="all";ui.st="offen"}render();load(ui.id);if(narrow())scrollTo(0,0)}
    else if(a==="fold"){ui.open=ui.open===b.dataset.v?"":b.dataset.v;render()}
    else if(a==="copy"){try{await navigator.clipboard.writeText(b.dataset.v);toast("Kopiert: "+b.dataset.v)}catch(er){toast(b.dataset.v)}}
    else if(a==="skipgap"){const g=gapsOf(m),i=+b.dataset.i;g.skip[i]=!g.skip[i];render()}
    else if(a==="edit"){if(ui.edit===m.id){ui.edit=null;api("PUT",mailUrl(m.id),{draft:m.draft}).catch(()=>{})}else{m.draft=compose(m);ui.edit=m.id}render()}
    else if(a==="later"){ui.skip=ui.skip.filter(x=>x!==m.id).concat(m.id);await next("Später")}
    else if(a==="status")await setStatus(m,b.dataset.v);
    else if(a==="give"){const v=b.dataset.v,r=await api("PUT",mailUrl(m.id),{owner:v});keep(r.mail);ui.open="";
      toast(v?(v===S.me.name?"Liegt jetzt in deinem Reiter":"Liegt jetzt im Reiter von "+cap(v)):"Zurück im Posteingang");
      if(ui.tab==="now"&&v!==S.me.name)await next("Weitergegeben");else render()}
    else if(a==="redraft"){const hint=b.dataset.hint||($("#f-hint")?$("#f-hint").value:"");ui.busy="redraft";ui.edit=null;render();
      try{const r=await api("POST",mailUrl(m.id)+"/draft",{hint});keep(r.mail);ui.open="";toast("Neuer Entwurf ist da")}finally{ui.busy="";render()}}
    else if(a==="primary"){
      if(m.needsReply===false&&!m.draft)return await setStatus(m,"irrelevant");
      if(ui.edit===m.id)ui.edit=null;
      if(missing(m)){render();const g=gapsOf(m),i=g.labels.findIndex((_,k)=>!g.skip[k]&&!g.v[k].trim()),f=$("#gap"+i);
        if(f){f.focus();f.closest(".gapfield").classList.add("shake")}return}
      ui.busy="outlook";render();
      try{const r=await api("POST",mailUrl(m.id)+"/outlook",{text:compose(m)});keep(r.mail)}finally{ui.busy=""}
      toast("Liegt in Outlook bei den Entwürfen. Dort nur noch senden.");await next("In Outlook")}
    else if(a==="tplEdit"){ui.tplId=b.dataset.id;render()}
    else if(a==="tplDel"){TPL=(await api("DELETE","/api/templates/"+b.dataset.id)).templates;ui.tplId=null;render();toast("Vorlage gelöscht")}
    else if(a==="delUser"){S.users=(await api("DELETE","/api/users/"+encodeURIComponent(b.dataset.name))).users;render();toast("Konto gelöscht")}
    else if(a==="logout"){await api("POST","/api/logout");S=null;MAILS=[];render()}
    else if(a==="sync"){b.disabled=true;b.textContent="Wird abgeglichen …";S.status=(await api("POST","/api/sync")).status;await loadMails();render();toast(S.status.error||"Postfach abgeglichen")}
    else if(a==="pushOff"){ui.pushOff=true;render()}
    else if(a==="push"){
      if(await Notification.requestPermission()!=="granted"){ui.pushOff=true;render();toast("Mitteilungen sind für diese App nicht erlaubt. Bitte in den Geräte-Einstellungen freigeben.");return}
      const reg=await navigator.serviceWorker.register("sw.js");await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(S.pushKey)});
      await api("POST","/api/push",{sub:sub.toJSON()});render();toast("Mitteilungen sind eingeschaltet")}
  }catch(err){toast(err.message);ui.busy="";render()}
});
document.addEventListener("input",e=>{
  const m=cur(),t=e.target;
  if(t.id==="q"){ui.q=t.value;$("#list").innerHTML=listItems()}
  else if(t.id==="draft"&&m)m.draft=t.value;
  else if(t.dataset.gap!==undefined&&m){gapsOf(m).v[+t.dataset.gap]=t.value;syncLetter()}
});
document.addEventListener("change",async e=>{
  const m=cur(),id=e.target.id;
  try{
    if(id==="f-tplpick"&&e.target.value){const t=TPL.find(x=>x.id===e.target.value);
      m.draft=t.text.replace(/\{name\}/g,m.fromName||"").replace(/\{bestellnummer\}/g,m.orderNo||"[BITTE PRÜFEN: Bestellnummer]").replace(/\{sendungsnummer\}/g,m.trackingNo||"[BITTE PRÜFEN: Sendungsnummer]").replace(/\{dhl_status\}/g,m.dhl?m.dhl.text:"[BITTE PRÜFEN: DHL-Status]");
      m.draftBy="regel";ui.open="";ui.edit=null;render();toast("Vorlage eingesetzt");await api("PUT",mailUrl(m.id),{draft:m.draft})}
    else if(id==="draft"&&m)await api("PUT",mailUrl(m.id),{draft:e.target.value});
  }catch(err){toast(err.message)}
});
document.addEventListener("keydown",e=>{
  if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&$("#primary")){e.preventDefault();$("#primary").click()}
  else if(e.key==="Enter"&&e.target.dataset&&e.target.dataset.gap!==undefined){e.preventDefault();const n=$("#gap"+(+e.target.dataset.gap+1));(n&&!n.disabled?n:$("#primary")).focus()}
});
document.addEventListener("animationend",e=>e.target.classList&&e.target.classList.remove("shake"));
document.addEventListener("submit",async e=>{
  e.preventDefault();const form=e.target,d=Object.fromEntries(new FormData(form)),kind=form.dataset.form;
  try{
    if(kind==="login"){await api("POST","/api/login",d);ui.tab="now";ui.anim=true;await boot();render()}
    else if(kind==="pw"){await api("POST","/api/password",d);form.reset();toast("Passwort geändert")}
    else if(kind==="tpl"){TPL=(await api("POST","/api/templates",d)).templates;ui.tplId=null;render();toast("Vorlage gespeichert")}
    else if(kind==="user"){S.users=(await api("POST","/api/users",d)).users;render();toast("Konto gespeichert")}
    else if(kind==="cfg"){CFG=(await api("PUT","/api/settings",{remindHours:d.remindHours,notes:d.notes,aiKey:d.aiKey,dhlKey:d.dhlKey,outlook:{mailbox:d.mailbox,tenant:d.tenant,clientId:d.clientId,secret:d.secret}})).settings;render();toast("Einstellungen gespeichert")}
  }catch(err){toast(err.message)}
});
async function refresh(){if(S&&(ui.tab==="now"||ui.tab==="all")&&!document.hidden&&!typing()&&!ui.busy&&!ui.loading)try{await loadMails();if(!typing()){focus();render()}}catch(e){}}
setInterval(refresh,60e3);
document.addEventListener("visibilitychange",refresh);
(async()=>{try{await boot()}catch(e){S=null}booted=true;render()})();
