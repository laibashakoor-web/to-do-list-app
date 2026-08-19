const STORAGE_KEY = 'taskFlowTasks';
const THEME_KEY = 'taskFlowTheme';

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const emptyText = document.getElementById('emptyText');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const filterBtns = document.querySelectorAll('.filter-btn');
const themeToggle = document.getElementById('themeToggle');
const sunIcon = document.getElementById('sunIcon');
const moonIcon = document.getElementById('moonIcon');

let tasks = loadTasks();
let currentFilter = 'all';

// ---------- Storage ----------
function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ---------- Theme ----------
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  sunIcon.style.display = theme === 'light' ? 'block' : 'none';
  moonIcon.style.display = theme === 'light' ? 'none' : 'block';
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  applyTheme(saved === 'light' ? 'light' : 'dark');
}

themeToggle.addEventListener('click', () => {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  applyTheme(isLight ? 'dark' : 'light');
});

// ---------- Rendering ----------
function uid() {
  return 'task-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getFilteredTasks() {
  if (currentFilter === 'active') return tasks.filter(t => !t.completed);
  if (currentFilter === 'completed') return tasks.filter(t => t.completed);
  return tasks;
}

function render() {
  const visible = getFilteredTasks();
  taskList.innerHTML = '';

  visible.forEach(task => {
    taskList.appendChild(buildTaskItem(task));
  });

  // Empty state text depends on whether there are tasks at all vs filtered result
  if (tasks.length === 0) {
    emptyText.textContent = 'No tasks yet. Add your first one above!';
    emptyState.style.display = 'block';
  } else if (visible.length === 0) {
    emptyText.textContent = 'No tasks match this filter.';
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
  }

  updateProgress();
}

function updateProgress() {
  if (tasks.length === 0) {
    progressSection.style.display = 'none';
    return;
  }
  progressSection.style.display = 'block';
  const completed = tasks.filter(t => t.completed).length;
  const percent = Math.round((completed / tasks.length) * 100);
  progressFill.style.width = percent + '%';
  progressText.textContent = completed + ' of ' + tasks.length + ' completed';
}

function buildTaskItem(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.completed ? ' completed' : '');
  li.dataset.id = task.id;

  // Checkbox circle
  const check = document.createElement('button');
  check.className = 'check-circle';
  check.type = 'button';
  check.setAttribute('aria-label', task.completed ? 'Mark as active' : 'Mark as completed');
  check.innerHTML = task.completed
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
    : '';
  check.addEventListener('click', () => {
    task.completed = !task.completed;
    saveTasks();
    render();
  });

  // Task text (double-click to edit)
  const text = document.createElement('span');
  text.className = 'task-text';
  text.textContent = task.text;
  text.tabIndex = 0;
  text.addEventListener('dblclick', () => startEdit(li, task));

  // Actions
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'icon-btn edit';
  editBtn.type = 'button';
  editBtn.setAttribute('aria-label', 'Edit task');
  editBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>';
  editBtn.addEventListener('click', () => startEdit(li, task));

  const delBtn = document.createElement('button');
  delBtn.className = 'icon-btn delete';
  delBtn.type = 'button';
  delBtn.setAttribute('aria-label', 'Delete task');
  delBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>';
  delBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => t.id !== task.id);
    saveTasks();
    render();
  });

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  li.appendChild(check);
  li.appendChild(text);
  li.appendChild(actions);

  return li;
}

function startEdit(li, task) {
  if (task.completed) return;

  const existingText = li.querySelector('.task-text');
  if (!existingText) return;

  const input = document.createElement('input');
  input.className = 'task-edit-input';
  input.type = 'text';
  input.value = task.text;
  input.maxLength = 150;

  li.replaceChild(input, existingText);
  input.focus();
  input.select();

  function commit() {
    const newText = input.value.trim();
    if (newText) {
      task.text = newText;
      saveTasks();
    }
    render();
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') render();
  });
  input.addEventListener('blur', commit);
}

// ---------- Add task ----------
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.unshift({
    id: uid(),
    text,
    completed: false,
    createdAt: Date.now()
  });

  saveTasks();
  taskInput.value = '';
  taskInput.focus();
  render();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

// ---------- Filters ----------
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

// ---------- Init ----------
initTheme();
render();