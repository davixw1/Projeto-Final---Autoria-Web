const STORAGE_KEY = "foco_e_trilha_tarefas_v1";

const DEFAULT_TASKS = [
  { id: 1, title: "Revisar lógica de programação", category: "Algoritmos", done: true },
  { id: 2, title: "Praticar laços de repetição", category: "Algoritmos", done: false },
  { id: 3, title: "Montar um moodboard", category: "Design", done: false },
  { id: 4, title: "Concluir o exercício de HTML", category: "Linguagens", done: false }
];

const WEEK_SESSIONS = [
  {
    label: "PRÓXIMA SESSÃO · 15H",
    title: "Estruturas condicionais",
    meta: "25 min de foco + 5 min de pausa",
    percent: 20,
    sub: "1 de 5 sessões concluídas. Bom começo!"
  },
  {
    label: "PRÓXIMA SESSÃO · 16H",
    title: "Fundamentos de layout e UI",
    meta: "25 min de foco + 5 min de pausa",
    percent: 40,
    sub: "2 de 5 sessões concluídas. Siga firme!"
  },
  {
    label: "PRÓXIMA SESSÃO · 14H",
    title: "Lógica de programação",
    meta: "25 min de foco + 5 min de pausa",
    percent: 60,
    sub: "3 de 5 sessões concluídas. Continue assim!"
  },
  {
    label: "PRÓXIMA SESSÃO · 14H",
    title: "HTML semântico e CSS Grid",
    meta: "25 min de foco + 5 min de pausa",
    percent: 60,
    sub: "3 de 5 sessões concluídas. Continue assim!"
  },
  {
    label: "PRÓXIMA SESSÃO · 17H",
    title: "Resolução de exercícios práticos",
    meta: "25 min de foco + 5 min de pausa",
    percent: 80,
    sub: "4 de 5 sessões concluídas. Quase lá!"
  },
  {
    label: "PRÓXIMA SESSÃO · 10H",
    title: "Revisão da semana e anotações",
    meta: "20 min de foco + 5 min de pausa",
    percent: 80,
    sub: "4 de 5 sessões concluídas. Quase lá!"
  },
  {
    label: "PRÓXIMA SESSÃO · 16H",
    title: "Planejamento da próxima semana",
    meta: "15 min de foco + 5 min de pausa",
    percent: 100,
    sub: "5 de 5 sessões concluídas. Semana concluída!"
  }
];

function getTagClass(category) {
  if (category === "Design") return "tag-lime";
  if (category === "Linguagens") return "tag-peach";
  return "tag-purple";
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [...DEFAULT_TASKS];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_TASKS];
  } catch {
    return [...DEFAULT_TASKS];
  }
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignora caso o navegador bloqueie armazenamento local
  }
}

let tasks = loadTasks();

// Menu mobile
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    mainNav.classList.toggle("is-open");
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mainNav.classList.remove("is-open");
    });
  });
}

// Seletor de dias em "Seu foco de hoje"
const dayButtons = document.querySelectorAll(".day-btn");
const sessionLabel = document.getElementById("sessionLabel");
const sessionTitle = document.getElementById("sessionTitle");
const sessionMeta = document.getElementById("sessionMeta");
const weekPercent = document.getElementById("weekPercent");
const weekProgressFill = document.getElementById("weekProgressFill");
const weekProgressSub = document.getElementById("weekProgressSub");

dayButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    dayButtons.forEach((b) => b.classList.remove("is-selected"));
    btn.classList.add("is-selected");

    const idx = Number(btn.dataset.dayIndex);
    const data = WEEK_SESSIONS[idx] || WEEK_SESSIONS[2];

    if (sessionLabel) sessionLabel.textContent = data.label;
    if (sessionTitle) sessionTitle.textContent = data.title;
    if (sessionMeta) sessionMeta.textContent = data.meta;
    if (weekPercent) weekPercent.textContent = `${data.percent}%`;
    if (weekProgressFill) weekProgressFill.style.width = `${data.percent}%`;
    if (weekProgressSub) weekProgressSub.textContent = data.sub;
  });
});

// Filtro de trilhas
const filterButtons = document.querySelectorAll(".filter-btn");
const trackCards = document.querySelectorAll(".track-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selectedCategory = btn.dataset.filter;

    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    trackCards.forEach((card) => {
      const cardCategory = card.dataset.category;
      const shouldShow = selectedCategory === "Todos" || cardCategory === selectedCategory;
      card.style.display = shouldShow ? "flex" : "none";
    });
  });
});

// Lista de metas interativa
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const formFeedback = document.getElementById("formFeedback");
const taskList = document.getElementById("taskList");
const tasksCountLabel = document.getElementById("tasksCountLabel");
const goalsSummary = document.getElementById("goalsSummary");
const goalsPercent = document.getElementById("goalsPercent");
const goalsProgressFill = document.getElementById("goalsProgressFill");

function updateTaskProgress() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  if (tasksCountLabel) {
    tasksCountLabel.textContent = `${total} ${total === 1 ? "tarefa" : "tarefas"}`;
  }
  if (goalsSummary) {
    goalsSummary.textContent = `${completed} de ${total} ${total === 1 ? "meta concluída" : "metas concluídas"}`;
  }
  if (goalsPercent) {
    goalsPercent.textContent = `${percent}%`;
  }
  if (goalsProgressFill) {
    goalsProgressFill.style.width = `${percent}%`;
  }
}

function renderTasks() {
  if (!taskList) return;
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "task-item";
    emptyItem.innerHTML = `<span class="task-text">Nenhuma meta cadastrada ainda. Adicione uma acima!</span>`;
    taskList.appendChild(emptyItem);
    updateTaskProgress();
    return;
  }

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " is-done" : ""}`;

    const leftDiv = document.createElement("div");
    leftDiv.className = "task-item-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = Boolean(task.done);
    checkbox.setAttribute("aria-label", `Marcar "${task.title}" como concluída`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks(tasks);
      renderTasks();
    });

    const spanTitle = document.createElement("span");
    spanTitle.className = "task-text";
    spanTitle.textContent = task.title;

    leftDiv.appendChild(checkbox);
    leftDiv.appendChild(spanTitle);

    const rightDiv = document.createElement("div");
    rightDiv.className = "task-item-right";

    const tagSpan = document.createElement("span");
    tagSpan.className = `tag ${getTagClass(task.category)}`;
    tagSpan.textContent = task.category;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "task-remove-btn";
    removeBtn.textContent = "✕";
    removeBtn.setAttribute("aria-label", `Remover tarefa "${task.title}"`);
    removeBtn.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks(tasks);
      renderTasks();
    });

    rightDiv.appendChild(tagSpan);
    rightDiv.appendChild(removeBtn);

    li.appendChild(leftDiv);
    li.appendChild(rightDiv);
    taskList.appendChild(li);
  });

  updateTaskProgress();
}

if (taskForm) {
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = taskInput ? taskInput.value.trim() : "";
    const category = taskCategory ? taskCategory.value : "";

    if (!title) {
      if (formFeedback) formFeedback.textContent = "Digite o nome da tarefa antes de adicionar.";
      return;
    }

    const finalCategory = category || "Algoritmos";

    tasks.unshift({
      id: Date.now(),
      title,
      category: finalCategory,
      done: false
    });

    saveTasks(tasks);
    renderTasks();

    if (taskInput) taskInput.value = "";
    if (taskCategory) taskCategory.selectedIndex = 0;
    if (formFeedback) formFeedback.textContent = "Meta adicionada com sucesso.";
  });
}

renderTasks();