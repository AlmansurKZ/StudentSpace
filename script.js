const KEY = "studentspace-data-v1";
const $ = id => document.getElementById(id);
let data = readData();
let filterMode = "all";

function readData() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.tasks)) return {tasks:saved.tasks, notes:typeof saved.notes==="string"?saved.notes:""};
  } catch (error) { console.warn("Не удалось прочитать данные:", error); }
  return {tasks:[], notes:""};
}
function saveData() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch(error) { notify("Не удалось сохранить данные"); console.error(error); }
}
let toastTimer;
function notify(message) {
  $("toast").textContent=message; $("toast").classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2000);
}
function plural(n) {
  const a=n%10,b=n%100;
  if(a===1&&b!==11)return "задание";
  if([2,3,4].includes(a)&&![12,13,14].includes(b))return "задания";
  return "заданий";
}
function updateStats() {
  const total=data.tasks.length, done=data.tasks.filter(t=>t.done).length, left=total-done;
  const percent=total?Math.round(done/total*100):0;
  $("totalTasks").textContent=total; $("doneTasks").textContent=done;
  $("leftTasks").textContent=left; $("progressValue").textContent=percent+"%";
  $("progressFill").style.width=percent+"%"; $("taskCount").textContent=total+" "+plural(total);
}
function render() {
  $("taskList").innerHTML="";
  const visible=data.tasks.filter(t=>filterMode==="all"||(filterMode==="active"&&!t.done)||(filterMode==="done"&&t.done));
  visible.forEach(task=>{
    const li=document.createElement("li"); li.className="task"+(task.done?" done":"");
    const check=document.createElement("button"); check.className="check"; check.type="button"; check.textContent=task.done?"✓":"";
    check.setAttribute("aria-label","Изменить статус задания");
    check.addEventListener("click",()=>{task.done=!task.done;saveData();render();});
    const copy=document.createElement("div"); copy.className="task-copy";
    const title=document.createElement("b"); title.textContent=task.title;
    const subject=document.createElement("small"); subject.textContent=task.subject;
    copy.append(title,subject);
    const del=document.createElement("button"); del.className="delete"; del.type="button"; del.textContent="×"; del.setAttribute("aria-label","Удалить задание");
    del.addEventListener("click",()=>{data.tasks=data.tasks.filter(t=>t.id!==task.id);saveData();render();notify("Задание удалено");});
    li.append(check,copy,del); $("taskList").append(li);
  });
  $("emptyState").hidden=visible.length!==0;
  updateStats();
}
$("taskForm").addEventListener("submit",event=>{
  event.preventDefault();
  const title=$("taskInput").value.trim();
  if(!title){notify("Введи название задания");return;}
  data.tasks.unshift({id:Date.now()+"-"+Math.random(),title,subject:$("taskSubject").value,done:false});
  saveData();render();$("taskForm").reset();$("taskInput").focus();notify("Задание добавлено");
});
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{
  filterMode=button.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===button));render();
}));
$("clearDone").addEventListener("click",()=>{
  const old=data.tasks.length;data.tasks=data.tasks.filter(t=>!t.done);saveData();render();
  notify(old===data.tasks.length?"Нет выполненных заданий":"Готовые задания удалены");
});
$("notesArea").value=data.notes;
$("notesArea").addEventListener("input",()=>{
  data.notes=$("notesArea").value;saveData();$("notesStatus").textContent="Сохранено";
});
document.querySelectorAll(".lesson").forEach(lesson=>lesson.addEventListener("click",()=>{
  lesson.classList.toggle("checked");lesson.lastElementChild.textContent=lesson.classList.contains("checked")?"✓":"○";
}));
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll("nav a").forEach(link=>link.addEventListener("click",()=>{
  document.querySelectorAll("nav a").forEach(a=>a.classList.remove("active"));link.classList.add("active");$("sidebar").classList.remove("open");
}));
render();
