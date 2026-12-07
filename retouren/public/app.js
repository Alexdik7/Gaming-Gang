"use strict";
const PLATS={cannaleo:"Cannaleo",doktorabc:"DoktorABC",bloomwell:"Bloomwell",sonst:"Andere"};
const API_PLATS=["cannaleo","doktorabc","bloomwell"];
const STAGES=["Eingang","Prüfung","Klärung","Entscheidung","Neuversand / Vernichtung","Abschluss"];
const REASONS=["Unzustellbar","Annahme verweigert","Nicht abgeholt","Adresse fehlerhaft","Transportschaden","Vom Patienten zurückgesendet","Sonstiges"];
const DHL_TXT={"pre-transit":"Angekündigt","transit":"Unterwegs","delivered":"Zugestellt","failure":"Zustellproblem","unknown":"Unbekannt"};
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=t=>t?new Date(t).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",year:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
const nowLocal=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};

let me=null,CASES=[],CFG=null,USERS=[],booted=false;
const ui={tab:"list",filter:"offen",q:"",id:null,draft:null,target:null,del:false};
const cur=()=>CASES.find(c=>c.id===ui.id);
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display="none",4500)}

/* ---------- Server ---------- */
async function api(method,url,data){
  let r;
  try{r=await fetch(url,{method,headers:{"Content-Type":"application/json","X-Requested-With":"retouren"},body:data?JSON.stringify(data):undefined})}
  catch(e){throw new Error("Keine Verbindung zum Server.")}
  let j={};try{j=await r.json()}catch(e){}
  if(r.status===401&&url!=="/api/login"&&me){me=null;render()}
  if(!r.ok){const er=new Error(j.error||"Fehler "+r.status);er.status=r.status;throw er}
  return j;
}
async function loadCases(){CASES=(await api("GET","/api/cases")).cases}
function keep(c){const i=CASES.findIndex(x=>x.id===c.id);if(i<0)CASES.push(c);else CASES[i]=c}
async function saveCase(c,set,logs){
  try{keep((await api("PUT","/api/cases/"+c.id,{rev:c.rev,set,log:logs||[]})).case)}
  catch(e){if(e.status===409){await loadCases().catch(()=>{});toast("Der Vorgang wurde inzwischen von jemand anderem geändert. Bitte den Stand prüfen und erneut eintragen.")}else toast(e.message)}
  render();
}
async function loadAdmin(){if(me&&me.role==="admin"){CFG=(await api("GET","/api/settings")).settings;USERS=(await api("GET","/api/users")).users}}

/* ---------- Barcode ---------- */
function classify(raw){
  const s=String(raw).trim().replace(/^\][A-Za-z]\d/,"");
  for(const p of API_PLATS) if(s.toLowerCase().includes(p)){
    const m=s.match(/[?&](?:id|order|code|nr)=([^&#]+)/i)||s.match(/([A-Za-z0-9\-_]+)\/?$/);
    return {kind:"order",plat:p,code:m?decodeURIComponent(m[1]):s};
  }
  const d=s.replace(/[\s()]/g,"");
  if(/^\d{14}$/.test(d))return {kind:"leit",code:d};
  if(/^JJD\d{6,}$/i.test(d)||/^\d{12}$/.test(d)||/^\d{20}$/.test(d)||/^[A-Z]{2}\d{9}DE$/i.test(d))return {kind:"dhl",code:d.toUpperCase()};
  const m=d.match(/^(CL|DA|BW)[-_]?\w+/i);
  if(m)return {kind:"order",plat:{CL:"cannaleo",DA:"doktorabc",BW:"bloomwell"}[m[1].toUpperCase()],code:d};
  return {kind:"unknown",code:s};
}
let reader=null;
function zx(){if(!window.ZXing)return null;if(!reader){const h=new Map();h.set(ZXing.DecodeHintType.TRY_HARDER,true);reader=new ZXing.BrowserMultiFormatReader(h)}return reader}
async function decodeFile(file){
  const r=zx();if(!r)throw new Error("Der Barcode-Leser konnte nicht geladen werden. Bitte Nummer eintippen.");
  const url=URL.createObjectURL(file);
  const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error("Das Bild konnte nicht gelesen werden."));i.src=url});
  for(const max of [1600,1000,2400]){
    const k=Math.min(1,max/Math.max(img.width,img.height)),cv=document.createElement("canvas");
    cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
    try{const res=await r.decodeFromImageUrl(cv.toDataURL("image/jpeg",.92));URL.revokeObjectURL(url);return res.getText()}catch(e){}
  }
  URL.revokeObjectURL(url);
  throw new Error("Kein Barcode erkannt. Näher herangehen, nur einen Barcode aufs Bild nehmen und auf gutes Licht achten.");
}
function openScan(target){
  ui.target=target||null;$("#scanMsg").textContent="";$("#manual").value="";
  $("#liveBtn").hidden=!(navigator.mediaDevices&&window.ZXing);
  $("#sheet").classList.add("on");
}
function closeScan(){if(reader)try{reader.reset()}catch(e){}$("#video").hidden=true;$("#sheet").classList.remove("on")}
function onCode(raw){
  const k=classify(raw);
  if(k.kind==="leit"){$("#scanMsg").textContent="Das war der Leitcode (14 Ziffern). Bitte den Barcode der Sendungsnummer scannen.";return}
  closeScan();
  if(ui.target){const el=document.getElementById(ui.target);if(el){el.value=k.code;toast("Übernommen: "+k.code)}return}
  const hit=CASES.find(c=>[c.dhlIn,c.dhlOut,c.orderNo].includes(k.code));
  if(hit){ui.tab="case";ui.id=hit.id;render();toast("Vorgang gefunden");return}
  ui.draft={plat:k.plat||"sonst",orderNo:k.kind==="order"?k.code:"",dhlIn:k.kind==="dhl"?k.code:"",note:k.kind==="unknown"?"Gescannter Code: "+k.code:""};
  ui.tab="new";render();
  if(k.kind==="order")lookup(true);
}
function readDraft(){const f=$("form[data-form=new]");if(f)ui.draft=Object.assign(ui.draft||{},Object.fromEntries(new FormData(f)))}
async function lookup(quiet){
  readDraft();const d=ui.draft;
  if(!d.orderNo){toast("Bitte zuerst die Bestellnummer eintragen.");return}
  try{const r=(await api("POST","/api/lookup",{plat:d.plat,code:d.orderNo})).data;
    for(const k in r)if(r[k]&&k!=="orderNo")d[k]=d[k]||r[k];
    render();toast("Daten von "+PLATS[d.plat]+" übernommen. Bitte prüfen.")}
  catch(e){if(!quiet||e.status!==400)toast(e.message)}
}

/* ---------- Ansichten ---------- */
const fld=(label,name,val,attr)=>`<label for="f-${name}">${label}<input id="f-${name}" name="${name}" value="${esc(val||"")}" ${attr||""}></label>`;
const sel=(label,name,opts,val)=>`<label for="f-${name}">${label}<select id="f-${name}" name="${name}">${opts.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${v===val?"selected":""}>${esc(t)}</option>`}).join("")}</select></label>`;
const scanBtn=id=>`<button type="button" class="small" data-act="scan" data-target="${id}">Scannen</button>`;
const stateOf=c=>c.stage>=6?(c.decision==="vernichtung"?"dest":"done"):"open";
function statusPill(c){
  if(c.stage>=6)return c.decision==="vernichtung"?'<span class="pill crit">Vernichtet</span>':'<span class="pill good">Neu versendet</span>';
  return '<span class="pill warn">'+esc(STAGES[c.stage])+" offen</span>";
}
function vLogin(){
  return `<form class="card stack login" data-form="login">
    <h2>Anmelden</h2>
    <div class="row">${fld("Name","user","",'autocomplete="username" autocapitalize="none" required')}</div>
    <div class="row">${fld("Passwort","password","",'type="password" autocomplete="current-password" required')}</div>
    <button class="pri">Anmelden</button></form>`;
}
function listItems(){
  const f={offen:c=>c.stage<6,neuversand:c=>c.decision==="neuversand",vernichtung:c=>c.decision==="vernichtung",fertig:c=>c.stage>=6}[ui.filter],q=ui.q.toLowerCase();
  return CASES.filter(f).filter(c=>!q||[c.id,c.orderNo,c.patRef,c.patName,c.dhlIn,c.dhlOut].join(" ").toLowerCase().includes(q)).sort((a,b)=>b.created-a.created).map(c=>`
    <button class="card item s-${stateOf(c)}" data-act="open" data-id="${c.id}">
      <span class="top"><b>${esc(PLATS[c.plat]||"")} · ${esc(c.orderNo||"ohne Bestellnummer")}</b>${statusPill(c)}</span>
      <span class="mute">Patient ${esc(c.patRef||"–")}${c.patName?" · "+esc(c.patName):""} · Eingang ${fmt(c.created)}</span>
      ${c.dhlIn?`<span class="mono">${esc(c.dhlIn)}</span>`:""}
    </button>`).join("")||'<p class="mute">Keine Vorgänge in dieser Ansicht. Mit „Scannen“ legst du eine Retoure an.</p>';
}
function vList(){
  const open=CASES.filter(c=>c.stage<6);
  const chip=(k,t)=>`<button class="chip" data-act="filter" data-f="${k}" aria-pressed="${ui.filter===k}">${t}</button>`;
  return `
  <div class="stats">
    <div class="stat"><b>${open.length}</b><span>offen</span></div>
    <div class="stat"><b>${open.filter(c=>c.stage<=1).length}</b><span>zu prüfen</span></div>
    <div class="stat"><b>${open.filter(c=>c.stage===3).length}</b><span>Entscheidung</span></div>
    <div class="stat"><b>${CASES.length-open.length}</b><span>abgeschlossen</span></div>
  </div>
  <label for="q">Suche<input id="q" type="search" placeholder="Bestellnummer, Patient, Sendungsnummer" value="${esc(ui.q)}"></label>
  <div class="chips">${chip("offen","Offen")+chip("neuversand","Neuversand")+chip("vernichtung","Vernichtung")+chip("fertig","Abgeschlossen")}</div>
  <div class="stack" id="list">${listItems()}</div>
  <button data-act="newEmpty">Retoure ohne Scan anlegen</button>`;
}
function vNew(){
  const d=ui.draft;
  return `<form class="card stack" data-form="new">
    <h2>Neue Retoure</h2>
    <div class="row">${sel("Plattform","plat",Object.entries(PLATS),d.plat)}${fld("Bestell- oder Vorgangsnummer","orderNo",d.orderNo)}</div>
    <div class="row">${scanBtn("f-orderNo")}<button type="button" class="small" data-act="lookup">Daten von der Plattform abrufen</button></div>
    <div class="row">${fld("Patienten-Nummer","patRef",d.patRef)}${fld("Name (freiwillig)","patName",d.patName)}</div>
    <div class="row">${fld("DHL-Sendungsnummer der Rücksendung","dhlIn",d.dhlIn)}</div>
    <div class="row">${scanBtn("f-dhlIn")}</div>
    <div class="row">${fld("Produkt / Sorte","product",d.product)}${fld("Menge in g","qty",d.qty,'inputmode="decimal"')}</div>
    <div class="row">${fld("Eingang am","created",d.created||nowLocal(),'type="datetime-local"')}</div>
    <label for="f-note">Bemerkung<textarea id="f-note" name="note">${esc(d.note||"")}</textarea></label>
    <button class="pri">Eingang erfassen</button>
  </form>`;
}
function stepForm(c){
  const yn=[["ja","Ja"],["nein","Nein"]];
  switch(c.stage){
    case 1:return `${sel("Grund der Retoure","reason",REASONS)}
      <div class="row">${sel("Paket ungeöffnet","closed",yn)}${sel("Siegel intakt","seal",yn)}${sel("Inhalt vollständig","full",yn)}</div>
      <div class="row">${fld("Produkt / Sorte","product",c.product)}${fld("Menge in g","qty",c.qty,'inputmode="decimal"')}${fld("Charge","batch",c.batch)}</div>
      <label for="f-text">Zustand, Auffälligkeiten<textarea id="f-text" name="text"></textarea></label>
      <button class="pri">Prüfung abschließen</button>`;
    case 2:return `${sel("Rücksprache mit","who",[PLATS[c.plat]||"Plattform","Patient","Arzt / Ärztin","Keine Rücksprache nötig"])}
      <label for="f-text">Ergebnis<textarea id="f-text" name="text"></textarea></label>
      <button class="pri">Klärung festhalten</button>`;
    case 3:return `${sel("Entscheidung","decision",[["neuversand","Neuversand an den Patienten"],["vernichtung","Vernichtung"]])}
      <label for="f-text">Begründung<textarea id="f-text" name="text" required></textarea></label>
      <button class="pri">Entscheidung festhalten</button>`;
    case 4:return c.decision==="neuversand"?
      `<div class="row">${fld("Neue DHL-Sendungsnummer","dhlOut","","required")}</div><div class="row">${scanBtn("f-dhlOut")}</div>
       <div class="row">${fld("Versendet am","when",nowLocal(),'type="datetime-local"')}</div>
       <label for="f-text">Bemerkung<textarea id="f-text" name="text"></textarea></label>
       <button class="pri">Neuversand festhalten</button>`:
      `<div class="row">${fld("Vernichtet am","when",nowLocal(),'type="datetime-local"')}${fld("Menge in g","qty",c.qty,'inputmode="decimal" required')}</div>
       <div class="row">${fld("Verfahren","method","",'required placeholder="z. B. unbrauchbar gemacht und entsorgt"')}</div>
       <div class="row">${fld("Durchgeführt von","by",me.name,"required")}${fld("Zeuge / Zeugin","witness","")}</div>
       <label for="f-text">Bemerkung<textarea id="f-text" name="text"></textarea></label>
       <button class="pri">Vernichtung dokumentieren</button>`;
    case 5:{const o=c.track.out;return `${c.decision==="neuversand"&&!(o&&o.code==="delivered")?'<p class="note">Die Zustellung des Neuversands ist noch nicht von DHL bestätigt.</p>':""}
      <label for="f-text">Abschlussvermerk<textarea id="f-text" name="text"></textarea></label>
      <button class="pri">Fall abschließen</button>`}
  }
  return "";
}
function dhlBlock(c,w,label){
  const no=w==="in"?c.dhlIn:c.dhlOut;if(!no)return "";
  const t=c.track[w]||{};
  return `<div class="stack" style="gap:4px"><div class="row"><span class="pill dhl">DHL</span><b>${label}</b>
    ${t.code?`<span class="pill ${t.code==="delivered"?"good":t.code==="failure"?"crit":""}">${esc(DHL_TXT[t.code]||t.code)}</span>`:""}</div>
    <span class="mono">${esc(no)}</span>
    ${t.text?`<span>${esc(t.text)} <span class="mute">${fmt(t.t)}</span></span>`:""}
    ${t.err?`<span class="mute">${esc(t.err)}</span>`:""}
    <div class="row"><button class="small" data-act="track" data-w="${w}">Status jetzt abrufen</button>${t.checked?`<span class="mute">geprüft ${fmt(t.checked)}</span>`:""}</div></div>`;
}
function vCase(){
  const c=cur();if(!c){ui.tab="list";return vList()}
  return `
  <div class="card stack">
    <div class="row" style="justify-content:space-between"><h2>${esc(PLATS[c.plat]||"")} · ${esc(c.orderNo||"ohne Nummer")}</h2>${statusPill(c)}</div>
    <div class="mute">Vorgang <span class="mono">${esc(c.id)}</span><br>
      Patient ${esc(c.patRef||"–")}${c.patName?" · "+esc(c.patName):""}<br>
      ${c.product?esc(c.product)+" · ":""}${c.qty?esc(c.qty)+" g":""}${c.batch?" · Charge "+esc(c.batch):""}</div>
    ${dhlBlock(c,"in","Rücksendung")}${dhlBlock(c,"out","Neuversand")}
  </div>
  <div class="card"><h2>Ablauf</h2>
    <ol class="steps">${STAGES.map((n,i)=>{
      const name=i===4?(c.decision==="neuversand"?"Neuversand":c.decision==="vernichtung"?"Vernichtung":n):n;
      const st=i<c.stage?"done":i===c.stage?"cur":"todo";
      return `<li class="${st}"><span class="dot">${st==="done"?"✓":i+1}</span><div class="stack">
        <h3>${esc(name)}</h3>${c.sum[i]?`<span class="mute">${esc(c.sum[i])}</span>`:""}
        ${st==="cur"?`<form class="stack" data-form="step">${stepForm(c)}</form>`:""}</div></li>`}).join("")}</ol>
    ${c.stage>1?'<button class="small" data-act="undo">Letzten Schritt zurücknehmen</button>':""}
  </div>
  <div class="card stack"><h2>Protokoll</h2>
    <ul class="log">${c.log.slice().sort((a,b)=>b.t-a.t).map(l=>`<li class="${l.kind||""}"><time>${fmt(l.t)}${l.by?" · "+esc(l.by):""}</time><div><b>${esc(l.title)}</b></div>${l.text?`<div class="mute">${esc(l.text)}</div>`:""}</li>`).join("")}</ul>
    <form class="stack" data-form="note"><label for="f-n">Notiz hinzufügen<textarea id="f-n" name="text" required></textarea></label><button>Notiz speichern</button></form>
  </div>
  ${me.role==="admin"?`<button data-act="delCase">${ui.del?"Wirklich endgültig löschen?":"Vorgang löschen"}</button>`:""}`;
}
function vCfg(){
  let h=`<div class="card stack"><h2>Angemeldet als ${esc(me.name)}</h2>
    <div class="row"><button data-act="logout">Abmelden</button><button data-act="csv">Liste als CSV kopieren</button></div>
    <textarea id="csvOut" hidden readonly aria-label="CSV-Liste"></textarea></div>
  <form class="card stack" data-form="pw"><h2>Passwort ändern</h2>
    <div class="row">${fld("Bisheriges Passwort","old","",'type="password" autocomplete="current-password" required')}</div>
    <div class="row">${fld("Neues Passwort (mindestens 10 Zeichen)","password","",'type="password" autocomplete="new-password" minlength="10" required')}</div>
    <button>Passwort speichern</button></form>`;
  if(me.role!=="admin"||!CFG)return h;
  const g=CFG;
  h+=`<form class="stack" data-form="cfg">
  <div class="card stack"><h2>DHL</h2>
    <p class="mute">Schnittstelle „Shipment Tracking – Unified“. Den Schlüssel gibt es im DHL-Entwicklerportal (developer.dhl.com). Der Server prüft offene Sendungen selbstständig, auch wenn niemand die App geöffnet hat.</p>
    <div class="row">${fld("DHL-API-Schlüssel","dhlKey","",`type="password" autocomplete="off" placeholder="${g.dhlKeySet?"gespeichert – leer lassen zum Behalten":"noch nicht hinterlegt"}"`)}</div>
    <div class="row">${fld("Offene Sendungen prüfen alle … Minuten","poll",g.poll,'type="number" min="10" max="240"')}</div>
  </div>
  ${API_PLATS.map(p=>`<div class="card stack"><h2>${PLATS[p]}</h2>
    <div class="row">${fld("Adresse der Schnittstelle","url_"+p,g.plat[p].url,'placeholder="https://…" inputmode="url" autocapitalize="none"')}</div>
    <div class="row">${fld("Zugangs-Token","token_"+p,"",`type="password" autocomplete="off" placeholder="${g.plat[p].tokenSet?"gespeichert – leer lassen zum Behalten":"noch nicht hinterlegt"}"`)}</div>
    <div class="row">${fld("Pfad für die Abfrage ({code} = gescannte Nummer)","path_"+p,g.plat[p].path,'autocapitalize="none"')}</div></div>`).join("")}
  <button class="pri">Anbindungen speichern</button></form>
  <div class="card stack"><h2>Konten</h2>
    ${USERS.map(u=>`<div class="user"><span><b>${esc(u.name)}</b> <span class="mute">${u.role==="admin"?"Verwaltung":"Mitarbeit"}</span></span>${u.name===me.name?"":`<button class="small" data-act="delUser" data-name="${esc(u.name)}">Löschen</button>`}</div>`).join("")}
    <form class="stack" data-form="user"><h3>Konto anlegen oder Passwort neu setzen</h3>
      <div class="row">${fld("Name (Kürzel)","name","",'autocapitalize="none" autocomplete="off" required')}${sel("Rolle","role",[["user","Mitarbeit"],["admin","Verwaltung"]])}</div>
      <div class="row">${fld("Passwort (mindestens 10 Zeichen)","password","",'type="password" autocomplete="new-password" minlength="10" required')}</div>
      <button>Konto speichern</button></form>
  </div>`;
  return h;
}
function render(){
  if(!booted)return;
  if(!me){$("#view").innerHTML=vLogin();$("#title").textContent="Retouren-Erfassung";$("#back").hidden=true;$("#nav").hidden=true;closeScan();return}
  $("#nav").hidden=false;
  $("#view").innerHTML={list:vList,new:vNew,case:vCase,cfg:vCfg}[ui.tab]();
  $("#title").textContent={list:"Retouren",new:"Neue Retoure",case:"Fallakte",cfg:"Einstellungen"}[ui.tab];
  $("#back").hidden=ui.tab==="list"||ui.tab==="cfg";
  $("#nav-list").setAttribute("aria-current",ui.tab==="cfg"?"false":"page");
  $("#nav-cfg").setAttribute("aria-current",ui.tab==="cfg"?"page":"false");
}

/* ---------- Ereignisse ---------- */
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act,c=cur();
  if(a!=="delCase")ui.del=false;
  try{
    if(a==="tab"){ui.tab=b.dataset.tab;if(ui.tab==="cfg")await loadAdmin();else await loadCases();render();scrollTo(0,0)}
    else if(a==="back"){ui.tab="list";render();loadCases().then(render).catch(()=>{})}
    else if(a==="filter"){ui.filter=b.dataset.f;render()}
    else if(a==="open"){ui.id=b.dataset.id;ui.tab="case";render();scrollTo(0,0)}
    else if(a==="newEmpty"){ui.draft={plat:"cannaleo"};ui.tab="new";render();scrollTo(0,0)}
    else if(a==="scan"){if(b.dataset.target)readDraft();openScan(b.dataset.target)}
    else if(a==="closeScan")closeScan();
    else if(a==="photo")$("#file").click();
    else if(a==="manual"){const v=$("#manual").value.trim();if(v)onCode(v)}
    else if(a==="live"){const v=$("#video");v.hidden=false;$("#scanMsg").textContent="Barcode ruhig vor die Kamera halten.";
      try{await zx().decodeFromConstraints({video:{facingMode:"environment"}},v,res=>{if(res)onCode(res.getText())})}
      catch(err){v.hidden=true;$("#scanMsg").textContent="Die Kamera ist nicht freigegeben. Bitte in den iPhone-Einstellungen erlauben oder „Foto aufnehmen“ nutzen."}}
    else if(a==="lookup")await lookup(false);
    else if(a==="track"){b.disabled=true;b.textContent="Wird abgerufen …";const r=await api("POST","/api/cases/"+c.id+"/track",{w:b.dataset.w});keep(r.case);render();toast(r.error||"DHL-Status aktualisiert")}
    else if(a==="undo"){const s=c.stage-1,sum=Object.assign({},c.sum);delete sum[s];
      const set={stage:s,sum};if(s<=3)set.decision="";if(s<=4)set.dhlOut="";
      await saveCase(c,set,[{title:"Schritt zurückgenommen",text:STAGES[s]}])}
    else if(a==="delCase"){if(!ui.del){ui.del=true;render();return}await api("DELETE","/api/cases/"+c.id);ui.del=false;await loadCases();ui.tab="list";render();toast("Vorgang gelöscht")}
    else if(a==="delUser"){USERS=(await api("DELETE","/api/users/"+encodeURIComponent(b.dataset.name))).users;render();toast("Konto gelöscht")}
    else if(a==="logout"){await api("POST","/api/logout");me=null;CASES=[];CFG=null;render()}
    else if(a==="csv"){
      const q=s=>'"'+String(s??"").replace(/"/g,'""')+'"';
      const csv=["Vorgang;Eingang;Plattform;Bestellnummer;Patient;Produkt;Menge g;Charge;DHL Rücksendung;Entscheidung;DHL Neuversand;Stand"]
        .concat(CASES.map(c=>[c.id,fmt(c.created),PLATS[c.plat],c.orderNo,c.patRef,c.product,c.qty,c.batch,c.dhlIn,c.decision||"",c.dhlOut||"",c.stage>=6?"abgeschlossen":STAGES[c.stage]+" offen"].map(q).join(";"))).join("\n");
      try{await navigator.clipboard.writeText(csv);toast("CSV in die Zwischenablage kopiert")}
      catch(err){const t=$("#csvOut");t.hidden=false;t.value=csv;t.select();toast("Bitte den Text markieren und kopieren.")}
    }
  }catch(err){toast(err.message);if(a==="track")render()}
});
$("#file").addEventListener("change",async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  $("#scanMsg").textContent="Barcode wird gelesen …";
  try{onCode(await decodeFile(f))}catch(err){$("#scanMsg").textContent=err.message}
});
document.addEventListener("input",e=>{if(e.target.id==="q"){ui.q=e.target.value;$("#list").innerHTML=listItems()}});
document.addEventListener("submit",async e=>{
  e.preventDefault();const form=e.target,d=Object.fromEntries(new FormData(form)),kind=form.dataset.form,c=cur();
  try{
    if(kind==="login"){me=(await api("POST","/api/login",d)).me;await loadCases();ui.tab="list";render()}
    else if(kind==="new"){
      if(!d.orderNo&&!d.dhlIn){toast("Bitte Bestellnummer oder DHL-Sendungsnummer angeben.");return}
      d.created=new Date(d.created).getTime()||Date.now();
      const n=(await api("POST","/api/cases",d)).case;keep(n);ui.id=n.id;ui.tab="case";ui.draft=null;render();scrollTo(0,0);
    }
    else if(kind==="note")await saveCase(c,{},[{title:"Notiz",text:d.text}]);
    else if(kind==="pw"){await api("POST","/api/password",d);form.reset();toast("Passwort geändert")}
    else if(kind==="user"){USERS=(await api("POST","/api/users",d)).users;render();toast("Konto gespeichert")}
    else if(kind==="cfg"){
      const plat={};for(const p of API_PLATS)plat[p]={url:d["url_"+p],token:d["token_"+p],path:d["path_"+p]};
      CFG=(await api("PUT","/api/settings",{dhlKey:d.dhlKey,poll:d.poll,plat})).settings;render();toast("Anbindungen gespeichert")
    }
    else if(kind==="step"){
      let title,text;const set={},yn=(v,a,b)=>v==="ja"?a:b;
      if(c.stage===1){Object.assign(set,{product:d.product,qty:d.qty,batch:d.batch,reason:d.reason});
        title="Prüfung abgeschlossen";text=[d.reason,yn(d.closed,"ungeöffnet","geöffnet"),yn(d.seal,"Siegel intakt","Siegel beschädigt"),yn(d.full,"vollständig","unvollständig"),
          (d.qty?d.qty+" g":"")+(d.batch?", Charge "+d.batch:""),d.text].filter(Boolean).join(" · ")}
      else if(c.stage===2){title="Klärung";text=d.who+(d.text?": "+d.text:"")}
      else if(c.stage===3){set.decision=d.decision;title="Entscheidung";text=(d.decision==="neuversand"?"Neuversand":"Vernichtung")+" · "+d.text}
      else if(c.stage===4&&c.decision==="neuversand"){set.dhlOut=d.dhlOut.replace(/\s/g,"");title="Neuversand übergeben";
        text=["Sendung "+set.dhlOut,"versendet "+fmt(d.when),d.text].filter(Boolean).join(" · ")}
      else if(c.stage===4){set.destroyed={when:d.when,qty:d.qty,method:d.method,by:d.by,witness:d.witness};title="Vernichtung dokumentiert";
        text=[d.qty+" g",d.method,fmt(d.when),"durch "+d.by,d.witness&&"Zeuge "+d.witness,d.text].filter(Boolean).join(" · ")}
      else{title="Fall abgeschlossen";text=d.text||"Abgeschlossen"}
      set.stage=c.stage+1;set.sum=Object.assign({},c.sum,{[c.stage]:text});
      const hadOut=!!set.dhlOut,id=c.id;
      await saveCase(c,set,[{title,text}]);
      if(hadOut)api("POST","/api/cases/"+id+"/track",{w:"out"}).then(r=>{keep(r.case);if(ui.tab==="case"&&ui.id===id&&!document.activeElement.matches("input,textarea,select"))render()}).catch(()=>{});
    }
  }catch(err){toast(err.message)}
});
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet")closeScan()});
setInterval(()=>{if(me&&ui.tab==="list"&&!document.hidden&&document.activeElement.id!=="q")loadCases().then(render).catch(()=>{})},60e3);
document.addEventListener("visibilitychange",()=>{if(me&&!document.hidden&&ui.tab==="list")loadCases().then(render).catch(()=>{})});
(async()=>{
  try{me=(await api("GET","/api/me")).me;await loadCases()}catch(e){me=null}
  booted=true;render();
})();
