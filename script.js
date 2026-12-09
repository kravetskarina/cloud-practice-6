const API = "https://cloud-practice-6-api.kravetskarina697.workers.dev";

const listEl = document.getElementById("list");
const statsEl = document.getElementById("stats");
const infoEl = document.getElementById("info");
const reloadBtn = document.getElementById("reloadBtn");
const priorityBtn = document.getElementById("priorityBtn");

let tasks = [];
let onlyTop = false;

function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function show() {
  const visible = onlyTop ? tasks.filter((t) => t.priority === 3) : tasks;

  listEl.innerHTML = visible
    .map(
      (t) => `
      <article class="task prio-${t.priority}">
        <h3>${esc(t.title)}</h3>
        <p><b>Категорія:</b> ${esc(t.category ? t.category.name : "Без категорії")}</p>
        <p><b>Статус:</b> ${esc(t.status)}</p>
        <p><b>Пріоритет:</b> ${t.priority}</p>
      </article>`
    )
    .join("");

  priorityBtn.classList.toggle("active", onlyTop);
  infoEl.textContent = onlyTop
    ? `Фільтр «Пріоритет 3»: ${visible.length} із ${tasks.length}`
    : `Усього завдань: ${tasks.length}`;
}

async function getJson(path) {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

async function loadTasks() {
  infoEl.textContent = "Завантаження...";
  try {
    const data = await getJson("/api/tasks");
    tasks = data.tasks;
    show();
  } catch (e) {
    infoEl.textContent = "Помилка: " + e.message;
    infoEl.className = "fail";
  }
}

async function loadStats() {
  try {
    const { stats } = await getJson("/api/stats");
    statsEl.innerHTML = `
      <div class="stat">Усього<b>${stats.total}</b></div>
      <div class="stat">Нові<b>${stats.new}</b></div>
      <div class="stat">У роботі<b>${stats.in_progress}</b></div>
      <div class="stat">Виконані<b>${stats.done}</b></div>
      <div class="stat">Пріоритет 3<b>${stats.high_priority}</b></div>`;
  } catch (e) {
    statsEl.innerHTML = `<p class="fail">Статистику не завантажено</p>`;
  }
}

priorityBtn.addEventListener("click", () => {
  onlyTop = !onlyTop;
  show();
});

reloadBtn.addEventListener("click", () => {
  loadTasks();
  loadStats();
});

loadTasks();
loadStats();
