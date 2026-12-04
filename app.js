const STORAGE_KEY = "focusmate.tasks.v1";
const $ = (id) => document.getElementById(id);
const today = new Date();
$("todayLabel").textContent = today.toLocaleDateString(undefined,{weekday:"short",month:"long",day:"numeric",year:"numeric"});
let tasks = loadTasks();
let activeFilter = "All";
let toastTimer;

function loadTasks(){
  try { const saved = localStorage.getItem(STORAGE_KEY); return saved ? JSON.parse(saved) : [
    {id:1,name:"Plan a meaningful day",category:"Personal",priority:"High",due:"",done:false,created:Date.now()-3000},
    {id:2,name:"Spend time learning",category:"Learning",priority:"Medium",due:"",done:false,created:Date.now()-2000},
    {id:3,name:"Take a short break",category:"Health",priority:"Low",due:"",done:true,created:Date.now()-1000}
  ]; } catch { return []; }
}
function save(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks)); }
function showToast(message){ const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200); }
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function filteredTasks(){
  const query=$("searchInput").value.trim().toLowerCase();
  let list=tasks.filter(t=>{
    const matchesFilter=activeFilter==="All" || (activeFilter==="Today" ? (!t.due || t.due===dateKey(today)) && !t.done : activeFilter==="Pending" ? !t.done : activeFilter==="Completed" ? t.done : t.category===activeFilter);
    return matchesFilter && (!query || (t.name+" "+t.category+" "+t.priority).toLowerCase().includes(query));
  });
  const sort=$("sortSelect").value;
  if(sort==="priority") list.sort((a,b)=>({High:0,Medium:1,Low:2}[a.priority]-{High:0,Medium:1,Low:2}[b.priority]) || b.created-a.created);
  if(sort==="newest") list.sort((a,b)=>b.created-a.created);
  if(sort==="az") list.sort((a,b)=>a.name.localeCompare(b.name));
  return list;
}
function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function render(){
  const done=tasks.filter(t=>t.done).length, remaining=tasks.length-done, percent=tasks.length?Math.round(done/tasks.length*100):0;
  $("totalCount").textContent=tasks.length;$("doneCount").textContent=done;$("remainingCount").textContent=remaining;
  $("progressPercent").textContent=percent+"%";$("progressBar").style.width=percent+"%";
  $("progressCaption").textContent=tasks.length?(percent===100?"Everything is complete. Well done!":"Keep going — every step counts."):"Let's get started.";
  $("listTitle").textContent=activeFilter==="All"?"Your tasks":activeFilter==="Today"?"Today's tasks":activeFilter==="Pending"?"Upcoming tasks":activeFilter==="Completed"?"Completed tasks":activeFilter+" tasks";
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.filter===activeFilter));
  const list=filteredTasks();$("taskList").innerHTML=list.map(t=>`
    <div class="task-row">
      <input class="task-check" type="checkbox" data-action="toggle" data-id="${t.id}" ${t.done?"checked":""} aria-label="Mark ${escapeHTML(t.name)} complete">
      <div class="task-info"><div class="task-title ${t.done?"done":""}">${escapeHTML(t.name)}</div><div class="task-meta"><span class="tag">${escapeHTML(t.category)}</span><span class="priority ${t.priority}">${t.priority} priority</span>${t.due?`<span class="due">· ${escapeHTML(t.due)}</span>`:""}</div></div>
      <button class="delete-btn" data-action="delete" data-id="${t.id}" aria-label="Delete ${escapeHTML(t.name)}">×</button>
    </div>`).join("");
  $("emptyState").hidden=list.length>0;$("taskList").hidden=list.length===0;
  $("suggestionBox").textContent="Your next step will appear here when you're ready.";
}
function addTask(data){
  tasks.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),...data,done:false,created:Date.now()});
  save();render();showToast("Task added to your workspace.");
}
function recommend(){
  const next=tasks.filter(t=>!t.done).sort((a,b)=>({High:0,Medium:1,Low:2}[a.priority]-{High:0,Medium:1,Low:2}[b.priority])||a.created-b.created)[0];
  $("suggestionBox").textContent=next?`Try this next: “${next.name}”. It has ${next.priority.toLowerCase()} priority. Focus on this one step, then review your list.`:"Your list is clear. Add a task whenever you're ready for your next step.";
}
$("openAdd").addEventListener("click",()=>$("taskDialog").showModal());
$("emptyAdd").addEventListener("click",()=>$("taskDialog").showModal());
$("closeDialog").addEventListener("click",()=>$("taskDialog").close());
$("cancelDialog").addEventListener("click",()=>$("taskDialog").close());
$("taskForm").addEventListener("submit",e=>{
  e.preventDefault();const name=$("taskName").value.trim();if(!name)return;
  addTask({name,category:$("taskCategory").value,priority:$("taskPriority").value,due:$("taskDue").value});
  $("taskForm").reset();$("taskDialog").close();
});
$("taskList").addEventListener("change",e=>{
  if(e.target.dataset.action==="toggle"){const t=tasks.find(x=>String(x.id)===e.target.dataset.id);if(t){t.done=e.target.checked;save();render();showToast(t.done?"Nice work — task completed.":"Task moved back to your list.");}}
});
$("taskList").addEventListener("click",e=>{
  const btn=e.target.closest("[data-action='delete']");if(!btn)return;
  tasks=tasks.filter(t=>String(t.id)!==btn.dataset.id);save();render();showToast("Task deleted.");
});
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;render();}));
$("searchInput").addEventListener("input",render);$("sortSelect").addEventListener("change",render);
$("suggestBtn").addEventListener("click",recommend);
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
render();
