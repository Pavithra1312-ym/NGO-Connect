// Frontend demo sign-in. This is not secure production authentication.
const DEMO_EMAIL="admin@ngoconnect.org", DEMO_PASSWORD="admin123";
const loginScreen=document.getElementById("loginScreen"), appShell=document.getElementById("appShell"), loginForm=document.getElementById("loginForm");
function showAuthenticatedApp(){loginScreen.hidden=true;appShell.hidden=false;}
if(sessionStorage.getItem("ngoConnectSignedIn")==="yes") showAuthenticatedApp();
loginForm.addEventListener("submit",event=>{event.preventDefault();const email=document.getElementById("loginEmail").value.trim().toLowerCase(),password=document.getElementById("loginPassword").value,error=document.getElementById("loginError");if(email===DEMO_EMAIL&&password===DEMO_PASSWORD){sessionStorage.setItem("ngoConnectSignedIn","yes");error.textContent="";showAuthenticatedApp();}else{error.textContent="Invalid email or password. Please try again.";}});
document.getElementById("logoutBtn").addEventListener("click",()=>{sessionStorage.removeItem("ngoConnectSignedIn");appShell.hidden=true;loginScreen.hidden=false;loginForm.reset();document.getElementById("loginError").textContent="";});

const STORAGE_KEY = "ngoConnectDataV1";
const today = () => new Date().toISOString().slice(0,10);
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN",{maximumFractionDigits:2});
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

const starterData = {
  donations: [
    {id:"d1",name:"Ananya Rao",type:"Money",date:today(),amount:5000,purpose:"Education support",notes:""},
    {id:"d2",name:"Green Mart",type:"Food",date:today(),amount:2500,purpose:"Food distribution",notes:"Groceries"}
  ],
  inventory: [
    {id:"i1",name:"Rice bags",category:"Food",quantity:25,unit:"bags",threshold:5,updated:today()},
    {id:"i2",name:"School notebooks",category:"Education",quantity:80,unit:"pieces",threshold:15,updated:today()},
    {id:"i3",name:"Blankets",category:"Clothing",quantity:4,unit:"pieces",threshold:5,updated:today()}
  ],
  volunteers: [
    {id:"v1",name:"Priya Sharma",phone:"9876543210",email:"priya@example.com",skills:"Teaching",task:"Weekend tutoring",status:"Active"},
    {id:"v2",name:"Rahul Kumar",phone:"9876501234",email:"rahul@example.com",skills:"Logistics",task:"Food distribution",status:"Active"}
  ],
  transactions: [
    {id:"t1",type:"Income",date:today(),description:"Community donation",category:"Donation",amount:5000,reference:"DEMO-001"},
    {id:"t2",type:"Expense",date:today(),description:"Learning materials",category:"Education",amount:1200,reference:"DEMO-002"}
  ]
};
let data;
try { data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(starterData); }
catch { data = JSON.parse(JSON.stringify(starterData)); }
function save(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); renderAll(); }
function toast(message){const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600);}
function emptyRow(cols,message="No records yet. Add your first record to get started."){return `<tr><td colspan="${cols}"><div class="empty-state">${message}</div></td></tr>`;}
function actionButtons(type,id){return `<button class="action-btn delete" data-delete="${type}" data-id="${escapeHTML(id)}">Delete</button>`;}
function sum(list){return list.reduce((a,x)=>a+Number(x.amount||0),0);}
function totals(){const income=sum(data.transactions.filter(x=>x.type==="Income"));const expense=sum(data.transactions.filter(x=>x.type==="Expense"));return {income,expense,balance:income-expense};}

function showPage(name){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  const titles={dashboard:"Dashboard",donations:"Donations",inventory:"Inventory",volunteers:"Volunteers",finance:"Financial Management",reports:"Transparency Reports"};
  document.getElementById("pageTitle").textContent=titles[name]||"Dashboard";
  document.getElementById("sidebar").classList.remove("open");
  if(name==="reports") renderReports();
  if(name==="donations") showLowestAmountPopup("donations");
  if(name==="finance") showLowestAmountPopup("transactions");
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.open)));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeModals));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModals();}));
function openModal(id){const modal=document.getElementById(id);modal.classList.add("show");const date=modal.querySelector('input[type="date"]');if(date&&!date.value)date.value=today();}
function closeModals(){document.querySelectorAll(".modal-backdrop").forEach(m=>m.classList.remove("show"));}

// Show the smallest recorded amount whenever the Donations or Finance page is opened.
function showLowestAmountPopup(section){
  const isDonation = section === "donations";
  const records = isDonation ? data.donations : data.transactions;
  const title = isDonation ? "Lowest Donation Amount" : "Lowest Transaction Amount";
  const modal = document.getElementById("lowestAmountModal");
  const heading = document.getElementById("lowestAmountTitle");
  const amount = document.getElementById("lowestAmountValue");
  const detail = document.getElementById("lowestAmountDetail");
  heading.textContent = title;

  if (!records.length) {
    amount.textContent = "No records yet";
    detail.textContent = "Add a record to see the lowest amount.";
  } else {
    const lowest = records.reduce((min, item) => Number(item.amount) < Number(min.amount) ? item : min);
    amount.textContent = money(lowest.amount);
    detail.textContent = isDonation
      ? `${lowest.name} · ${lowest.type} donation`
      : `${lowest.description} · ${lowest.type}`;
  }
  modal.classList.add("show");
}

document.querySelectorAll("form[data-form]").forEach(form=>form.addEventListener("submit",e=>{
  e.preventDefault();const f=new FormData(form);const type=form.dataset.form;const v=Object.fromEntries(f.entries());
  if(type==="donation"){
    const item={id:uid(),name:v.name.trim(),type:v.type,date:v.date,amount:Number(v.amount),purpose:v.purpose.trim(),notes:v.notes.trim()};
    data.donations.unshift(item);
    // Cash donations are also reflected as income; in-kind values are informational only.
    if(v.type==="Money") data.transactions.unshift({id:uid(),type:"Income",date:v.date,description:"Donation from "+v.name,category:"Donation",amount:Number(v.amount),reference:""});
  }
  if(type==="inventory") data.inventory.unshift({id:uid(),name:v.name.trim(),category:v.category,quantity:Number(v.quantity),unit:v.unit.trim(),threshold:Number(v.threshold),updated:today()});
  if(type==="volunteer") data.volunteers.unshift({id:uid(),name:v.name.trim(),phone:v.phone.trim(),email:v.email.trim(),skills:v.skills.trim(),task:v.task.trim(),status:v.status});
  if(type==="transaction") data.transactions.unshift({id:uid(),type:v.type,date:v.date,description:v.description.trim(),category:v.category,amount:Number(v.amount),reference:v.reference.trim()});
  save();form.reset();closeModals();toast("Record saved successfully.");
}));

document.addEventListener("click",e=>{
  const btn=e.target.closest("[data-delete]");if(!btn)return;
  const {delete:type,id}=btn.dataset;
  if(!confirm("Are you sure you want to delete this record?"))return;
  data[type]=data[type].filter(x=>x.id!==id);save();toast("Record deleted.");
});

function renderDashboard(){
  const t=totals();
  document.getElementById("statDonations").textContent=money(sum(data.donations.filter(d=>d.type==="Money")));
  document.getElementById("statInventory").textContent=data.inventory.length;
  document.getElementById("statVolunteers").textContent=data.volunteers.filter(v=>v.status==="Active").length;
  document.getElementById("statBalance").textContent=money(t.balance);
  document.getElementById("recentDonations").innerHTML=data.donations.slice(0,5).map(d=>`<tr><td><strong>${escapeHTML(d.name)}</strong></td><td>${escapeHTML(d.date)}</td><td>${money(d.amount)}</td><td><span class="pill">Recorded</span></td></tr>`).join("")||emptyRow(4);
  document.getElementById("inventorySnapshot").innerHTML=data.inventory.slice(0,5).map(i=>`<div><div class="snapshot-row"><span>${escapeHTML(i.name)}</span><b>${i.quantity} ${escapeHTML(i.unit)}</b></div><div class="stock-bar"><i style="width:${Math.min(100,Math.max(3,i.quantity/Math.max(1,i.threshold*3)*100))}%"></i></div></div>`).join("")||`<div class="empty-state">No inventory items yet.</div>`;
}
function renderDonations(){
  const q=(document.getElementById("donationSearch").value||"").toLowerCase();
  const list=data.donations.filter(d=>(d.name+" "+d.type+" "+d.purpose).toLowerCase().includes(q));
  document.getElementById("donationsTable").innerHTML=list.map(d=>`<tr><td><strong>${escapeHTML(d.name)}</strong></td><td>${escapeHTML(d.type)}</td><td>${escapeHTML(d.date)}</td><td>${money(d.amount)}</td><td>${escapeHTML(d.purpose||"—")}</td><td>${actionButtons("donations",d.id)}</td></tr>`).join("")||emptyRow(6);
  document.getElementById("donationCount").textContent=data.donations.length;
  document.getElementById("donationTotal").textContent=money(sum(data.donations));
  document.getElementById("latestDonation").textContent=data.donations[0]?.date||"—";
}
function renderInventory(){
  const q=(document.getElementById("inventorySearch").value||"").toLowerCase();
  const list=data.inventory.filter(i=>(i.name+" "+i.category).toLowerCase().includes(q));
  document.getElementById("inventoryTable").innerHTML=list.map(i=>`<tr><td><strong>${escapeHTML(i.name)}</strong></td><td>${escapeHTML(i.category)}</td><td>${i.quantity}</td><td>${escapeHTML(i.unit)}</td><td>${escapeHTML(i.updated)}</td><td><span class="pill ${i.quantity<=i.threshold?"warning":""}">${i.quantity<=i.threshold?"Low stock":"In stock"}</span></td><td>${actionButtons("inventory",i.id)}</td></tr>`).join("")||emptyRow(7);
  document.getElementById("inventoryCount").textContent=data.inventory.length;
  document.getElementById("inventoryQuantity").textContent=data.inventory.reduce((a,i)=>a+i.quantity,0);
  document.getElementById("lowStockCount").textContent=data.inventory.filter(i=>i.quantity<=i.threshold).length;
}
function renderVolunteers(){
  const q=(document.getElementById("volunteerSearch").value||"").toLowerCase();
  const list=data.volunteers.filter(v=>(v.name+" "+v.skills+" "+v.task).toLowerCase().includes(q));
  document.getElementById("volunteersTable").innerHTML=list.map(v=>`<tr><td><strong>${escapeHTML(v.name)}</strong></td><td>${escapeHTML(v.phone)}</td><td>${escapeHTML(v.email||"—")}</td><td>${escapeHTML(v.skills||"—")}</td><td>${escapeHTML(v.task||"—")}</td><td><span class="pill ${v.status==="Active"?"":"inactive"}">${escapeHTML(v.status)}</span></td><td>${actionButtons("volunteers",v.id)}</td></tr>`).join("")||emptyRow(7);
  document.getElementById("volunteerCount").textContent=data.volunteers.length;
  document.getElementById("activeVolunteerCount").textContent=data.volunteers.filter(v=>v.status==="Active").length;
  document.getElementById("taskCount").textContent=data.volunteers.filter(v=>v.task.trim()).length;
}
function renderFinance(){
  const q=(document.getElementById("financeSearch").value||"").toLowerCase(),t=totals();
  document.getElementById("financeIncome").textContent=money(t.income);document.getElementById("financeExpense").textContent=money(t.expense);document.getElementById("financeBalance").textContent=money(t.balance);
  const list=data.transactions.filter(x=>(x.description+" "+x.category+" "+x.type).toLowerCase().includes(q));
  document.getElementById("financeTable").innerHTML=list.map(x=>`<tr><td>${escapeHTML(x.date)}</td><td><span class="pill ${x.type==="Expense"?"warning":""}">${escapeHTML(x.type)}</span></td><td><strong>${escapeHTML(x.description)}</strong>${x.reference?`<br><small>Ref: ${escapeHTML(x.reference)}</small>`:""}</td><td>${escapeHTML(x.category)}</td><td>${money(x.amount)}</td><td>${actionButtons("transactions",x.id)}</td></tr>`).join("")||emptyRow(6);
}
function renderReports(){
  const t=totals();document.getElementById("reportDate").textContent="Generated: "+today();
  document.getElementById("reportIncome").textContent=money(t.income);document.getElementById("reportExpense").textContent=money(t.expense);document.getElementById("reportBalance").textContent=money(t.balance);
  const groups={};data.donations.forEach(d=>groups[d.type]=(groups[d.type]||0)+Number(d.amount));
  document.getElementById("donationBreakdown").innerHTML=Object.entries(groups).map(([k,v])=>`<div class="break-row"><span>${escapeHTML(k)}</span><b>${money(v)}</b></div>`).join("")||`<div class="empty-state">No donation data.</div>`;
  document.getElementById("resourceBreakdown").innerHTML=data.inventory.map(i=>`<div class="break-row"><span>${escapeHTML(i.name)}</span><b>${i.quantity} ${escapeHTML(i.unit)}</b></div>`).join("")||`<div class="empty-state">No inventory data.</div>`;
  document.getElementById("reportTransactions").innerHTML=data.transactions.slice(0,8).map(x=>`<tr><td>${escapeHTML(x.date)}</td><td>${escapeHTML(x.description)}</td><td>${escapeHTML(x.type)}</td><td>${money(x.amount)}</td></tr>`).join("")||emptyRow(4);
}
function renderAll(){renderDashboard();renderDonations();renderInventory();renderVolunteers();renderFinance();if(document.getElementById("page-reports").classList.contains("active"))renderReports();}
["donationSearch","inventorySearch","volunteerSearch","financeSearch"].forEach(id=>document.getElementById(id).addEventListener("input",()=>({donationSearch:renderDonations,inventorySearch:renderInventory,volunteerSearch:renderVolunteers,financeSearch:renderFinance}[id])()));
document.getElementById("printReportBtn").addEventListener("click",()=>window.print());
document.getElementById("clearDataBtn").addEventListener("click",()=>{if(confirm("Reset all demo records to the original sample data?")){data=JSON.parse(JSON.stringify(starterData));save();toast("Demo data has been reset.");}});
renderAll();
