
const $ = id => document.getElementById(id);
const STORAGE_KEY = 'moneywise_v1';
const COLORS = ['#536df0','#18a77b','#f0a44b','#a27be8','#e36b73','#6f879e'];
const categories = ['Pocket money','Food & snacks','Travel','Books & study','Entertainment','Other'];

const todayISO = () => {
 const d=new Date();
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

const money = n => '₹' + Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});

const parseDate = s => {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s||'')) return null;
 const [y,m,day]=s.split('-').map(Number);
 const d=new Date(y,m-1,day);
 return d.getFullYear()!==y||d.getMonth()!==m-1||d.getDate()!==day?null:d;
};

const fmtDate = s => parseDate(s)?.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) || s;
const daysBetween = (a,b) => Math.ceil((b-a)/86400000);

const demo = () => {
 const t=new Date();
 const ago=n=>{
  const d=new Date(t);
  d.setDate(d.getDate()-n);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 };
 return [
 {id:1,date:ago(0),type:'in',category:'Pocket money',amount:500,note:'Weekly pocket money'},
 {id:2,date:ago(1),type:'out',category:'Food & snacks',amount:60,note:'Snacks after school'},
 {id:3,date:ago(2),type:'out',category:'Travel',amount:40,note:'Bus fare'},
 {id:4,date:ago(3),type:'out',category:'Food & snacks',amount:85,note:'Juice and sandwich'},
 {id:5,date:ago(4),type:'out',category:'Books & study',amount:120,note:'Notebook'},
 {id:6,date:ago(5),type:'out',category:'Entertainment',amount:50,note:'Game top-up'},
 {id:7,date:ago(6),type:'in',category:'Pocket money',amount:300,note:'Extra pocket money'}
 ];
};

let state;
try { state=JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch(e) { state=null; }

if(!state || !Array.isArray(state.entries)) {
 state={
  entries:demo(),
  goal:{
   name:'Headphones',
   amount:2000,
   date:(()=>{
    let d=new Date();
    d.setDate(d.getDate()+20);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
   })()
  }
 };
}

let editingId=null;

function persist(){
 localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
}

function totals(){
 let inc=0,out=0;
 state.entries.forEach(e=>e.type==='in'?inc+=e.amount:out+=e.amount);
 return {inc,out,balance:inc-out};
}

function render(){
 const t=totals();
 $('totalIncome').textContent=money(t.inc);
 $('totalExpense').textContent=money(t.out);
 $('balance').textContent=money(t.balance);

 $('goalName').value=state.goal.name;
 $('goalAmount').value=state.goal.amount;
 $('goalDate').value=state.goal.date;

 $('goalTitle').textContent=state.goal.name || 'Savings goal';

 const pct=state.goal.amount>0?Math.max(0,Math.min(100,t.balance/state.goal.amount*100)):0;

 $('goalPercent').textContent=Math.round(pct)+'%';
 $('goalProgress').style.width=pct+'%';
 $('goalSaved').textContent=money(Math.max(0,t.balance))+' saved';
 $('goalRemaining').textContent=money(Math.max(0,state.goal.amount-t.balance))+' to go';

 renderChart(t.out);
 renderAlerts(t);
 renderRows();
}

function renderChart(total){
 const canvas=$('spendingChart');
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);

 const sums=categories.map(c=>state.entries.filter(e=>e.type==='out'&&e.category===c).reduce((s,e)=>s+e.amount,0));
 const active=sums.map((v,i)=>({v,i})).filter(x=>x.v>0);

 $('chartTotal').textContent=money(total);
 const legend=$('legend');
 legend.innerHTML='';

 if(!active.length){
  ctx.beginPath();
  ctx.arc(160,130,83,0,Math.PI*2);
  ctx.strokeStyle='#edf0f5';
  ctx.lineWidth=23;
  ctx.stroke();
  legend.innerHTML='<span class="muted-copy">No spending recorded yet.</span>';
  return;
 }

 let start=-Math.PI/2;

 active.forEach(({v,i})=>{
  let end=start+v/total*Math.PI*2;
  ctx.beginPath();
  ctx.arc(160,130,83,start,end-.025);
  ctx.strokeStyle=COLORS[i];
  ctx.lineWidth=23;
  ctx.lineCap='round';
  ctx.stroke();
  start=end;

  const el=document.createElement('div');
  el.className='legend-item';
  el.innerHTML=`<i style="background:${COLORS[i]}"></i><span>${categories[i]}</span><b>${Math.round(v/total*100)}%</b>`;
  legend.appendChild(el);
 });
}

function renderAlerts(t){
 const alerts=[];
 const goal=state.goal;
 const remaining=Math.max(0,Number(goal.amount)-t.balance);
 const today=parseDate(todayISO());
 const due=parseDate(goal.date);

 if(due){
  const days=daysBetween(today,due);

  if(remaining===0)
   alerts.push(`Great progress! Your balance has reached the target for <strong>${escapeHTML(goal.name)}</strong>.`);
  else if(days>0)
   alerts.push(`Save <strong>${money(Math.ceil(remaining/days))} a day</strong> to reach your goal in <strong>${days} days</strong>. You still need ${money(remaining)}.`);
  else
   alerts.push(`Your goal date has arrived or passed. You still need <strong>${money(remaining)}</strong> for ${escapeHTML(goal.name)}. Consider updating the target date.`);
 }else{
  alerts.push('Set a valid target date to get a daily savings plan.');
 }

 const spendBy=categories.map(c=>({
  c,
  v:state.entries.filter(e=>e.type==='out'&&e.category===c).reduce((s,e)=>s+e.amount,0)
 })).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);

 if(t.out>0&&spendBy.length){
  let top=spendBy[0];
  alerts.push(`<strong>${escapeHTML(top.c)}</strong> makes up <strong>${Math.round(top.v/t.out*100)}%</strong> of your spending. Your total spending is ${money(t.out)}.`);
 }else{
  alerts.push('Add an expense to see which category takes the biggest share of your spending.');
 }

 const last=state.entries.map(e=>parseDate(e.date)).filter(Boolean).sort((a,b)=>b-a)[0];

 if(last){
  const gap=daysBetween(last,today);
  if(gap>=7)
   alerts.push(`No transactions have been recorded for ${gap} days. Add your latest activity to keep your tracker up to date.`);
 }

 $('alerts').innerHTML=alerts.map(a=>`<div class="alert-item"><i class="alert-dot"></i><span>${a}</span></div>`).join('');
}

function renderRows(){
 const q=$('searchInput').value.trim().toLowerCase();
 const cat=$('filterCategory').value;
 const from=$('dateFrom').value;
 const to=$('dateTo').value;

 let rows=state.entries.filter(e=>
  (!cat||e.category===cat)&&
  (!from||e.date>=from)&&
  (!to||e.date<=to)&&
  (!q||`${e.category} ${e.note} ${e.type}`.toLowerCase().includes(q))
 ).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);

 $('transactionRows').innerHTML=rows.map(e=>`
 <tr>
  <td>${fmtDate(e.date)}</td>
  <td><span class="type-pill ${e.type}"><i></i>${e.type==='in'?'Money received':'Money spent'}</span></td>
  <td class="note-cell"><strong>${escapeHTML(e.category)}</strong><small>${escapeHTML(e.note||'—')}</small></td>
  <td class="amount ${e.type==='in'?'positive':''}">${e.type==='in'?'+':'−'}${money(e.amount)}</td>
  <td><div class="row-actions">
   <button class="mini-btn" data-edit="${e.id}">Edit</button>
   <button class="mini-btn delete" data-delete="${e.id}">Delete</button>
  </div></td>
 </tr>`).join('');

 $('emptyState').classList.toggle('hidden',rows.length>0);
 $('recordCount').textContent=`${rows.length} ${rows.length===1?'record':'records'}`;
}

function escapeHTML(s){
 return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function openForm(entry=null){
 editingId=entry?.id??null;
 $('entryForm').classList.remove('hidden');
 $('formHeading').textContent=entry?'Edit transaction':'Add a transaction';
 $('saveEntry').textContent=entry?'Save changes':'Save entry';
 $('entryDate').value=entry?.date||todayISO();
 $('entryType').value=entry?.type||'in';
 $('entryCategory').value=entry?.category||'';
 $('entryAmount').value=entry?.amount??'';
 $('entryNote').value=entry?.note||'';
 $('formError').textContent='';
 $('entryForm').scrollIntoView({behavior:'smooth',block:'nearest'});
}

function closeForm(){
 $('entryForm').classList.add('hidden');
 editingId=null;
}

$('todayLabel').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});

$('showForm').addEventListener('click',()=>openForm());
$('closeForm').addEventListener('click',closeForm);
$('cancelForm').addEventListener('click',closeForm);

$('entryForm').addEventListener('submit',ev=>{
 ev.preventDefault();

 const date=$('entryDate').value;
 const type=$('entryType').value;
 const category=$('entryCategory').value;
 const amount=Number($('entryAmount').value);
 const note=$('entryNote').value.trim();

 let err='';

 if(!parseDate(date)) err='Please enter a real transaction date.';
 else if(date>todayISO()) err='Transaction date cannot be in the future.';
 else if(!['in','out'].includes(type)) err='Choose money received or spent.';
 else if(!categories.includes(category)) err='Please choose a category.';
 else if(!Number.isFinite(amount)||amount<=0) err='Amount must be a number greater than ₹0.';

 if(err){
  $('formError').textContent=err;
  return;
 }

 const record={
  id:editingId??Date.now(),
  date,type,category,
  amount:Math.round(amount*100)/100,
  note
 };

 if(editingId!==null){
  state.entries=state.entries.map(e=>e.id===editingId?record:e);
 }else{
  state.entries.push(record);
 }

 persist();
 render();
 closeForm();
});

$('goalForm').addEventListener('submit',ev=>{
 ev.preventDefault();

 const name=$('goalName').value.trim();
 const amount=Number($('goalAmount').value);
 const date=$('goalDate').value;

 if(!name||!Number.isFinite(amount)||amount<=0||!parseDate(date)||date<todayISO()){
  alert('Enter a goal name, a positive target amount and a target date today or later.');
  return;
 }

 state.goal={name,amount:Math.round(amount*100)/100,date};
 persist();
 render();
});

$('transactionRows').addEventListener('click',ev=>{
 const edit=ev.target.closest('[data-edit]');
 const del=ev.target.closest('[data-delete]');

 if(edit){
  const entry=state.entries.find(e=>e.id===Number(edit.dataset.edit));
  if(entry)openForm(entry);
 }

 if(del){
  const id=Number(del.dataset.delete);
  const entry=state.entries.find(e=>e.id===id);

  if(entry&&confirm(`Delete this ${entry.type==='in'?'received':'spent'} entry of ${money(entry.amount)}?`)){
   state.entries=state.entries.filter(e=>e.id!==id);
   persist();
   render();
  }
 }
});

['searchInput','filterCategory','dateFrom','dateTo'].forEach(id=>$(id).addEventListener('input',renderRows));

$('clearFilters').addEventListener('click',()=>{
 $('searchInput').value='';
 $('filterCategory').value='';
 $('dateFrom').value='';
 $('dateTo').value='';
 renderRows();
});

$('resetDemo').addEventListener('click',()=>{
 if(confirm('Reset all entries and goal to the fictional demo data?')){
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
 }
});

persist();
render();
