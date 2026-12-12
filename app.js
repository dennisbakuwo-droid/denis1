const KEY="trustlink_demo_v1";
const seed={branches:[
{id:"B001",name:"Main Branch",manager:"Administrator",float:1000000,status:"Active"},
{id:"B002",name:"Branch 02",manager:"—",float:750000,status:"Active"}],
employees:[
{id:"EMP001",name:"Administrator",branch:"B001",role:"System Admin",status:"Active"},
{id:"EMP002",name:"Sample Cashier",branch:"B001",role:"Cashier",status:"Active"},
{id:"EMP003",name:"Branch 02 Cashier",branch:"B002",role:"Cashier",status:"Active"}],
transactions:[],audit:[]};
let db=JSON.parse(localStorage.getItem(KEY)||"null")||seed;
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function money(n){return "MWK "+Number(n||0).toLocaleString()}
function now(){return new Date().toLocaleString()}
function audit(action,details){db.audit.unshift({time:now(),user:"Administrator",action,details});save()}
function populate(){
 const bs=db.branches.map(b=>`<option value="${b.id}">${b.name}</option>`).join("");
 document.querySelector("#txnBranch").innerHTML=bs;document.querySelector("#reconBranch").innerHTML=bs;
 document.querySelector("#txnEmployee").innerHTML=db.employees.filter(e=>e.status==="Active").map(e=>`<option value="${e.id}">${e.name}</option>`).join("");
}
function render(){
 populate();
 const today=new Date().toDateString();
 const tx=db.transactions.filter(t=>new Date(t.time).toDateString()===today);
 document.querySelector("#statCount").textContent=tx.length;
 document.querySelector("#statValue").textContent=money(tx.reduce((a,t)=>a+t.amount,0));
 document.querySelector("#statBranches").textContent=db.branches.filter(b=>b.status==="Active").length;
 const alerts=db.branches.filter(b=>variance(b.id)!==0).length;document.querySelector("#statAlerts").textContent=alerts;
 document.querySelector("#branchActivity").innerHTML=db.branches.map(b=>{
  const bt=db.transactions.filter(t=>t.branch===b.id);return `<div style="padding:12px 0;border-bottom:1px solid #edf1f5"><b>${b.name}</b><span class="mini"> — ${bt.length} transactions · ${money(bt.reduce((a,t)=>a+t.amount,0))}</span></div>`}).join("");
 document.querySelector("#recent").innerHTML=db.transactions.slice(0,6).map(t=>`<div style="padding:11px 0;border-bottom:1px solid #edf1f5"><b>${t.id}</b><div class="mini">${t.type} · ${t.provider} · ${money(t.amount)} · ${t.branchName}</div></div>`).join("")||'<span class="mini">No transactions yet.</span>';
 renderTx();renderBranches();renderEmployees();renderAudit();renderRecon();
}
function renderTx(){
 const q=(document.querySelector("#txnSearch")?.value||"").toLowerCase();
 document.querySelector("#txnTable").innerHTML=db.transactions.filter(t=>[t.id,t.reference,t.employeeName,t.branchName].join(" ").toLowerCase().includes(q)).map(t=>`<tr><td>${t.id}</td><td>${t.branchName}</td><td>${t.employeeName}</td><td>${t.provider}</td><td>${t.type}</td><td>${money(t.amount)}</td><td><span class="badge ok">Successful</span></td><td>${t.time}</td></tr>`).join("")||'<tr><td colspan="8" class="mini">No transactions found.</td></tr>';
}
function renderBranches(){document.querySelector("#branchTable").innerHTML=db.branches.map(b=>`<tr><td><b>${b.name}</b></td><td>${b.id}</td><td>${b.manager}</td><td>${money(b.float)}</td><td><span class="badge ok">${b.status}</span></td></tr>`).join("")}
function renderEmployees(){document.querySelector("#employeeTable").innerHTML=db.employees.map(e=>`<tr><td>${e.id}</td><td><b>${e.name}</b></td><td>${db.branches.find(b=>b.id===e.branch)?.name||e.branch}</td><td>${e.role}</td><td><span class="badge ok">${e.status}</span></td></tr>`).join("")}
function renderAudit(){document.querySelector("#auditTable").innerHTML=db.audit.map(a=>`<tr><td>${a.time}</td><td>${a.user}</td><td>${a.action}</td><td>${a.details}</td></tr>`).join("")||'<tr><td colspan="4" class="mini">No audit events yet.</td></tr>'}
function variance(branchId){
 const b=db.branches.find(x=>x.id===branchId); if(!b)return 0;
 const tx=db.transactions.filter(t=>t.branch===branchId);
 // Prototype convention: deposits/payments add to branch position; withdrawals reduce it.
 const net=tx.reduce((s,t)=>s+(t.type==="Withdrawal"?-t.amount:t.amount),0);
 return net; // represents movement from opening float; closing count is entered below
}
function renderRecon(){
 const id=document.querySelector("#reconBranch").value||db.branches[0]?.id;if(!id)return;
 const b=db.branches.find(x=>x.id===id), tx=db.transactions.filter(t=>t.branch===id);
 const received=tx.filter(t=>t.type!=="Withdrawal").reduce((s,t)=>s+t.amount,0),paid=tx.filter(t=>t.type==="Withdrawal").reduce((s,t)=>s+t.amount,0);
 const expected=b.float+received-paid;
 document.querySelector("#recon").innerHTML=`<p class="mini">${b.name} · Opening float ${money(b.float)}</p>
 <div class="recon-grid"><div class="recon-box">Money received<strong>${money(received)}</strong></div><div class="recon-box">Money paid out<strong>${money(paid)}</strong></div><div class="recon-box">Expected position<strong>${money(expected)}</strong></div></div>
 <hr style="border:0;border-top:1px solid #edf1f5;margin:22px 0">
 <label>Actual closing cash / position<input id="actualClosing" type="number" min="0" placeholder="Enter counted amount"></label>
 <button class="primary" id="checkClosing">Check variance</button>
 <div id="varianceResult" style="margin-top:15px"></div>`;
 document.querySelector("#checkClosing").onclick=()=>{
  const actual=Number(document.querySelector("#actualClosing").value);
  if(!Number.isFinite(actual))return;
  const diff=actual-expected;
  document.querySelector("#varianceResult").innerHTML=diff===0?`<span class="badge ok">MATCH — No variance</span>`:`<span class="badge ${diff<0?"bad":"warn"}">${diff<0?"SHORTAGE":"OVERAGE"}: ${money(Math.abs(diff))}</span>`;
  audit("Reconciliation checked",`${b.name}: expected ${money(expected)}, actual ${money(actual)}, variance ${money(diff)}`);renderAudit();
 }
}
function show(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));document.querySelector("#"+page).classList.remove("hidden");
 document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
 document.querySelector("#pageTitle").textContent=page[0].toUpperCase()+page.slice(1);
 if(window.matchMedia("(max-width:850px)").matches) window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelector("#loginForm").onsubmit=e=>{e.preventDefault();document.querySelector("#login").classList.add("hidden");document.querySelector("#app").classList.remove("hidden");document.querySelector("#today").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"});render()};
document.querySelector("#logout").onclick=()=>{document.querySelector("#app").classList.add("hidden");document.querySelector("#login").classList.remove("hidden")};
document.querySelectorAll(".nav").forEach(n=>n.onclick=()=>show(n.dataset.page));
document.querySelector("#quickTxn").onclick=()=>show("transactions");
document.querySelector("#txnSearch").oninput=renderTx;
document.querySelector("#reconBranch").onchange=renderRecon;
document.querySelector("#txnForm").onsubmit=e=>{
 e.preventDefault();const branch=document.querySelector("#txnBranch").value, emp=document.querySelector("#txnEmployee").value;
 const b=db.branches.find(x=>x.id===branch),en=db.employees.find(x=>x.id===emp);
 const t={id:"TL-"+Date.now().toString().slice(-8),branch,branchName:b.name,employee:emp,employeeName:en.name,provider:provider.value,type:txnType.value,amount:Number(amount.value),reference:reference.value,customerRef:customerRef.value,time:now()};
 db.transactions.unshift(t);audit("Transaction created",`${t.id} — ${t.type} ${money(t.amount)} — ${t.branchName} — ${t.employeeName}`);save();e.target.reset();populate();render();show("transactions");
};
document.querySelector("#addBranch").onclick=()=>{
 openModal("Add branch",`<form id="branchForm"><label>Branch name<input id="bn" required></label><label>Opening float (MWK)<input id="bf" type="number" required></label><button class="primary">Create branch</button></form>`);
 document.querySelector("#branchForm").onsubmit=e=>{e.preventDefault();const id="B"+String(db.branches.length+1).padStart(3,"0");db.branches.push({id,name:bn.value,manager:"—",float:Number(bf.value),status:"Active"});audit("Branch created",`${bn.value} (${id})`);save();closeModal();render()}
};
document.querySelector("#addEmployee").onclick=()=>{
 openModal("Add employee",`<form id="empForm"><label>Full name<input id="en" required></label><label>Branch<select id="eb">${db.branches.map(b=>`<option value="${b.id}">${b.name}</option>`).join("")}</select></label><label>Role<select id="er"><option>Cashier</option><option>Branch Manager</option></select></label><button class="primary">Create employee</button></form>`);
 document.querySelector("#empForm").onsubmit=e=>{e.preventDefault();const id="EMP"+String(db.employees.length+1).padStart(3,"0");db.employees.push({id,name:en.value,branch:eb.value,role:er.value,status:"Active"});audit("Employee created",`${en.value} (${id})`);save();closeModal();render()}
};
function openModal(title,body){document.querySelector("#modalTitle").textContent=title;document.querySelector("#modalBody").innerHTML=body;document.querySelector("#modal").classList.remove("hidden")}
function closeModal(){document.querySelector("#modal").classList.add("hidden")}
document.querySelector("#closeModal").onclick=closeModal;
render();