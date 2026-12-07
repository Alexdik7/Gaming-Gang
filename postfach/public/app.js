"use strict";
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=t=>t?new Date(t).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
function ago(t){const m=Math.round((Date.now()-t)/60e3);return m<60?`vor ${Math.max(m,1)} Min.`:m<1440?`vor ${Math.round(m/60)} Std.`:`vor ${Math.round(m/1440)} Tg.`}

let S=null,MAILS=[],TPL=[],CFG=null,booted=false;
const ui={tab:"inbox",who:"mine",st:"offen",q:"",id:null,body:"",loading:false,tplId:null,busy:""};
const cur=()=>MAILS.find(m=>m.id===ui.id);
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display="none",5000)}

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
const mailUrl=id=>"/api/mails/"+encodeURIComponent(id);
const late=m=>m.status==="offen"&&m.needsReply!==false&&Date.now()-m.received>(S.remindHours||4)*3600e3;

/* ---------- Ansichten ---------- */
const fld=(label,name,val,attr)=>`<label for="f-${name}">${label}<input id="f-${name}" name="${name}" value="${esc(val||"")}" ${attr||""}></label>`;
const sel=(label,name,opts,val)=>`<label for="f-${name}">${label}<select id="f-${name}" name="${name}">${opts.map(([v,t])=>`<option value="${esc(v)}" ${v===val?"selected":""}>${esc(t)}</option>`).join("")}</select></label>`;
function vLogin(){
  return `<form class="card stack login" data-form="login"><h2>Anmelden</h2>
    <div class="row">${fld("Name","user","",'autocomplete="username" autocapitalize="none" required')}</div>
    <div class="row">${fld("Passwort","password","",'type="password" autocomplete="current-password" required')}</div>
    <button class="pri">Anmelden</button></form>`;
}
function pill(m){
  if(m.status==="beantwortet")return '<span class="pill good">Beantwortet</span>';
  if(m.status==="irrelevant")return '<span class="pill">Nicht relevant</span>';
  if(m.outlookDraft)return '<span class="pill">Entwurf in Outlook</span>';
  return late(m)?'<span class="pill crit">Wartet '+ago(m.received).replace("vor ","")+'</span>':'<span class="pill warn">Offen</span>';
}
function filtered(){
  const q=ui.q.toLowerCase();
  return MAILS.filter(m=>ui.who==="all"||(ui.who==="mine"?m.owner===S.me.name:!m.owner))
    .filter(m=>m.status===ui.st)
    .filter(m=>!q||[m.subject,m.fromName,m.fromAddr,m.orderNo,m.trackingNo,m.summary].join(" ").toLowerCase().includes(q))
    .sort((a,b)=>ui.st==="offen"?a.received-b.received:b.received-a.received);
}
function listItems(){
  return filtered().map(m=>`<button class="card item s-${m.status==="offen"?(late(m)?"late":"open"):m.status==="beantwortet"?"done":"irr"}${m.id===ui.id?" sel":""}" data-act="open" data-id="${esc(m.id)}">
      <span class="top"><b>${esc(m.fromName||m.fromAddr)}</b>${pill(m)}</span>
      <span>${esc(m.subject)}</span>
      <span class="sub">${esc(m.summary||m.preview)}</span>
      <span class="mute">${m.topic?esc(S.topics[m.topic])+" · ":""}${fmt(m.received)}${m.owner?" · "+esc(m.owner):" · nicht zugeordnet"}</span>
    </button>`).join("")||'<p class="empty">Keine E-Mails in dieser Ansicht.</p>';
}
function vList(){
  const open=MAILS.filter(m=>m.status==="offen"),n=f=>open.filter(f).length;
  const chip=(grp,k,t)=>`<button class="chip" data-act="${grp}" data-v="${k}" aria-pressed="${ui[grp]===k}">${t}</button>`;
  return `<div class="stats">
      <div class="stat"><b>${n(m=>m.owner===S.me.name)}</b><span>meine offenen</span></div>
      <div class="stat"><b>${n(m=>!m.owner)}</b><span>nicht zugeordnet</span></div>
      <div class="stat"><b>${n(late)}</b><span>warten zu lange</span></div>
      <div class="stat"><b>${open.length}</b><span>offen gesamt</span></div>
    </div>
    <label for="q">Suche<input id="q" type="search" placeholder="Absender, Betreff, Bestell- oder Sendungsnummer" value="${esc(ui.q)}"></label>
    <div class="chips">${chip("who","mine","Meine")+chip("who","none","Nicht zugeordnet")+chip("who","all","Alle")}</div>
    <div class="chips">${chip("st","offen","Offen")+chip("st","beantwortet","Beantwortet")+chip("st","irrelevant","Nicht relevant")}</div>
    <div class="stack" id="list">${listItems()}</div>`;
}
function vMail(){
  const m=cur();
  if(!m)return '<p class="empty">Wähle links eine E-Mail aus.</p>';
  if(ui.loading)return '<p class="empty">E-Mail wird geladen und eingeordnet …</p>';
  const users=[["","Nicht zugeordnet"]].concat(S.users.map(u=>[u.name,u.name]));
  const busy=k=>ui.busy===k?"disabled":"";
  return `<div class="card stack">
      <div class="row" style="justify-content:space-between"><h2>${esc(m.subject)}</h2>${pill(m)}</div>
      <dl class="kv">
        <dt>Von</dt><dd>${esc(m.fromName)} &lt;${esc(m.fromAddr)}&gt;</dd>
        <dt>Eingang</dt><dd>${fmt(m.received)} (${ago(m.received)})</dd>
        ${m.summary?`<dt>Kurz</dt><dd>${esc(m.summary)}</dd>`:""}
        ${m.orderNo?`<dt>Bestellung</dt><dd class="mono">${esc(m.orderNo)}</dd>`:""}
        ${m.trackingNo?`<dt>Sendung</dt><dd class="mono">${esc(m.trackingNo)}</dd>`:""}
        ${m.dhl?`<dt>DHL</dt><dd>${esc(m.dhl.text)}</dd>`:""}
        ${m.status!=="offen"&&m.doneBy?`<dt>Erledigt</dt><dd>${esc(m.doneBy)}, ${fmt(m.doneAt)}</dd>`:""}
      </dl>
      <div class="row">${sel("Zuständig","owner",users,m.owner||"")}${sel("Thema","topic",Object.entries(S.topics),m.topic||"sonstiges")}</div>
      <div class="mailtext">${esc(ui.body)}</div>
    </div>
    <div class="card stack">
      <div class="row" style="justify-content:space-between"><h2>Antwort-Entwurf</h2><span class="pill">${m.draftBy==="ki"?"von der KI geschrieben":"aus Vorlage"}</span></div>
      ${m.aiError?`<p class="banner">Die KI war nicht erreichbar, deshalb stammt der Entwurf aus der Vorlage. (${esc(m.aiError)})</p>`:""}
      ${m.needsReply===false&&!m.draft?'<p class="note">Diese E-Mail braucht vermutlich keine Antwort. Du kannst sie als nicht relevant markieren.</p>':""}
      <label for="draft">Text prüfen und anpassen<textarea id="draft" class="draft">${esc(m.draft||"")}</textarea></label>
      ${/\[BITTE PRÜFEN/.test(m.draft||"")?'<p class="note">Stellen mit „BITTE PRÜFEN“ musst du noch nachsehen und ersetzen, bevor der Entwurf nach Outlook geht.</p>':""}
      <div class="row">${sel("Vorlage einsetzen","tplpick",[["","– auswählen –"]].concat(TPL.map(t=>[t.id,t.title])),"")}</div>
      <div class="row">${fld("Wunsch für einen neuen Entwurf","hint","",'placeholder="z. B. kürzer, Alternative anbieten, um Rückruf bitten"')}</div>
      <div class="row"><button data-act="redraft" ${busy("redraft")}>${ui.busy==="redraft"?"Wird geschrieben …":"Entwurf neu schreiben"}</button>
        <button class="pri" data-act="outlook" ${busy("outlook")}>${ui.busy==="outlook"?"Wird abgelegt …":"Als Entwurf in Outlook ablegen"}</button></div>
      ${m.outlookDraft?`<p class="mute">Zuletzt als Entwurf in Outlook abgelegt: ${fmt(m.outlookDraft)}${m.draftUser?" von "+esc(m.draftUser):""}. Sobald die Antwort aus Outlook gesendet ist, wird die E-Mail hier automatisch als beantwortet markiert.</p>`:""}
    </div>
    <div class="card row">
      ${m.status==="offen"?'<button data-act="status" data-v="irrelevant">Nicht relevant</button><button data-act="status" data-v="beantwortet">Als erledigt markieren</button>'
        :'<button data-act="status" data-v="offen">Wieder öffnen</button>'}
    </div>`;
}
function vInbox(){
  const st=S.status;
  const warn=!st.quelle?'<p class="banner">Das Outlook-Postfach ist noch nicht verbunden. Die Verwaltung trägt die Zugangsdaten unter Einstellungen ein.</p>'
    :st.error?`<p class="banner">Der letzte Abgleich mit dem Postfach ist fehlgeschlagen: ${esc(st.error)}</p>`
    :st.quelle==="beispiel"?'<p class="note">Beispieldaten: Diese E-Mails sind erfunden und dienen nur zum Ausprobieren.</p>':"";
  return `${warn}<div class="panes${ui.id?" detail":""}"><div class="pane list">${vList()}</div><div class="pane view">${vMail()}</div></div>`;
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
  const canPush="serviceWorker" in navigator&&"PushManager" in window;
  let h=`<div class="narrow"><div class="card stack"><h2>Angemeldet als ${esc(S.me.name)}</h2>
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
  const logged=!!S;
  $("#nav").hidden=!logged;
  if(!logged){$("#view").innerHTML=vLogin();$("#title").textContent="Postfach-Assistent";$("#back").hidden=true;$("#sync").textContent="";return}
  $("#view").innerHTML={inbox:vInbox,tpl:vTpl,cfg:vCfg}[ui.tab]();
  $("#title").textContent={inbox:"Postfach",tpl:"Vorlagen",cfg:"Einstellungen"}[ui.tab];
  $("#back").hidden=!(ui.tab==="inbox"&&ui.id&&matchMedia("(max-width:820px)").matches);
  $("#sync").textContent=S.status.lastSync?"Stand "+fmt(S.status.lastSync):"";
  for(const t of ["inbox","tpl","cfg"])$("#nav-"+t).setAttribute("aria-current",ui.tab===t?"page":"false");
}
async function boot(){const r=await api("GET","/api/state");S=r;await loadMails();TPL=(await api("GET","/api/templates")).templates}
async function openMail(id){
  ui.id=id;ui.loading=true;ui.body="";render();
  try{const r=await api("GET",mailUrl(id));keep(r.mail);ui.body=r.body}catch(e){toast(e.message);ui.id=null}
  ui.loading=false;render();if(matchMedia("(max-width:820px)").matches)scrollTo(0,0);
}
const typing=()=>document.activeElement&&document.activeElement.matches("input,textarea,select");
function saveDraftLocal(){const m=cur(),d=$("#draft");if(m&&d)m.draft=d.value}
function b64(s){const p="=".repeat((4-s.length%4)%4),raw=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(raw,c=>c.charCodeAt(0))}

/* ---------- Ereignisse ---------- */
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act,m=cur();
  try{
    if(a==="tab"){ui.tab=b.dataset.tab;if(ui.tab==="cfg"&&S.me.role==="admin")CFG=(await api("GET","/api/settings")).settings;if(ui.tab==="inbox")await loadMails();render();scrollTo(0,0)}
    else if(a==="back"){ui.id=null;render();loadMails().then(()=>{if(!ui.id)render()}).catch(()=>{})}
    else if(a==="who"||a==="st"){ui[a]=b.dataset.v;render()}
    else if(a==="open")await openMail(b.dataset.id);
    else if(a==="status"){const r=await api("PUT",mailUrl(m.id),{status:b.dataset.v,draft:$("#draft")?$("#draft").value:m.draft});keep(r.mail);
      if(b.dataset.v!=="offen"){ui.id=null;toast(b.dataset.v==="irrelevant"?"Als nicht relevant markiert":"Als erledigt markiert")}render()}
    else if(a==="redraft"){ui.busy="redraft";const hint=$("#f-hint").value;render();
      try{const r=await api("POST",mailUrl(m.id)+"/draft",{hint});keep(r.mail);toast("Neuer Entwurf ist da")}finally{ui.busy="";render()}}
    else if(a==="outlook"){saveDraftLocal();ui.busy="outlook";render();
      try{const r=await api("POST",mailUrl(m.id)+"/outlook",{text:m.draft});keep(r.mail);toast("Der Entwurf liegt jetzt in Outlook. Dort prüfen und senden.")}finally{ui.busy="";render()}}
    else if(a==="tplEdit"){ui.tplId=b.dataset.id;render()}
    else if(a==="tplDel"){TPL=(await api("DELETE","/api/templates/"+b.dataset.id)).templates;ui.tplId=null;render();toast("Vorlage gelöscht")}
    else if(a==="delUser"){S.users=(await api("DELETE","/api/users/"+encodeURIComponent(b.dataset.name))).users;render();toast("Konto gelöscht")}
    else if(a==="logout"){await api("POST","/api/logout");S=null;MAILS=[];render()}
    else if(a==="sync"){b.disabled=true;b.textContent="Wird abgeglichen …";S.status=(await api("POST","/api/sync")).status;await loadMails();render();toast(S.status.error||"Postfach abgeglichen")}
    else if(a==="push"){
      if(await Notification.requestPermission()!=="granted"){toast("Mitteilungen sind für diese App nicht erlaubt. Bitte in den Geräte-Einstellungen freigeben.");return}
      const reg=await navigator.serviceWorker.register("sw.js");await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(S.pushKey)});
      await api("POST","/api/push",{sub:sub.toJSON()});toast("Mitteilungen sind eingeschaltet")}
  }catch(err){toast(err.message);if(a==="sync")render()}
});
document.addEventListener("input",e=>{
  if(e.target.id==="q"){ui.q=e.target.value;$("#list").innerHTML=listItems()}
  if(e.target.id==="draft")saveDraftLocal();
});
document.addEventListener("change",async e=>{
  const m=cur(),id=e.target.id;
  try{
    if(id==="f-owner"||id==="f-topic"){saveDraftLocal();const r=await api("PUT",mailUrl(m.id),id==="f-owner"?{owner:e.target.value}:{topic:e.target.value});keep(r.mail);render();
      toast(id==="f-owner"?(e.target.value?"Zugeordnet und in den Ordner von "+e.target.value+" verschoben":"Zurück in den Posteingang verschoben"):"Thema geändert")}
    else if(id==="f-tplpick"&&e.target.value){const t=TPL.find(x=>x.id===e.target.value);
      $("#draft").value=t.text.replace(/\{name\}/g,m.fromName||"").replace(/\{bestellnummer\}/g,m.orderNo||"[BITTE PRÜFEN: Bestellnummer]").replace(/\{sendungsnummer\}/g,m.trackingNo||"[BITTE PRÜFEN: Sendungsnummer]").replace(/\{dhl_status\}/g,m.dhl?m.dhl.text:"[BITTE PRÜFEN: DHL-Status]");
      saveDraftLocal();e.target.value="";toast("Vorlage eingesetzt")}
    else if(id==="draft"&&m)await api("PUT",mailUrl(m.id),{draft:e.target.value});
  }catch(err){toast(err.message);render()}
});
document.addEventListener("submit",async e=>{
  e.preventDefault();const form=e.target,d=Object.fromEntries(new FormData(form)),kind=form.dataset.form;
  try{
    if(kind==="login"){await api("POST","/api/login",d);await boot();ui.tab="inbox";render()}
    else if(kind==="pw"){await api("POST","/api/password",d);form.reset();toast("Passwort geändert")}
    else if(kind==="tpl"){TPL=(await api("POST","/api/templates",d)).templates;ui.tplId=null;render();toast("Vorlage gespeichert")}
    else if(kind==="user"){S.users=(await api("POST","/api/users",d)).users;render();toast("Konto gespeichert")}
    else if(kind==="cfg"){CFG=(await api("PUT","/api/settings",{remindHours:d.remindHours,notes:d.notes,aiKey:d.aiKey,dhlKey:d.dhlKey,outlook:{mailbox:d.mailbox,tenant:d.tenant,clientId:d.clientId,secret:d.secret}})).settings;render();toast("Einstellungen gespeichert")}
  }catch(err){toast(err.message)}
});
async function refresh(){if(S&&ui.tab==="inbox"&&!document.hidden&&!typing()&&!ui.busy)try{await loadMails();if(!typing())render()}catch(e){}}
setInterval(refresh,60e3);
document.addEventListener("visibilitychange",refresh);
(async()=>{try{await boot()}catch(e){S=null}booted=true;render()})();
