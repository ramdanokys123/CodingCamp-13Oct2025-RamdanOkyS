// ==================== To-Do List App ====================
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dateInput = document.getElementById('todo-date');
const listEl = document.getElementById('list');
const filterEl = document.getElementById('filter');
const totalCountEl = document.getElementById('total-count');
const clearAllBtn = document.getElementById('clear-all');
const TODO_KEY = 'todo_tailwind_data_v1';

let todos = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');

function save() {
  localStorage.setItem(TODO_KEY, JSON.stringify(todos));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function showError(el, show) {
  if (!el) return;
  show ? el.classList.remove('hidden') : el.classList.add('hidden');
}

function validate() {
  const todoError = document.getElementById('todo-error');
  const dateError = document.getElementById('date-error');
  let ok = true;

  if (!input.value.trim()) {
    showError(todoError, true);
    ok = false;
  } else showError(todoError, false);

  if (!dateInput.value) {
    showError(dateError, true);
    ok = false;
  } else showError(dateError, false);

  return ok;
}

function addTodo(text, date) {
  todos.push({
    id: uid(),
    text: text.trim(),
    date,
    done: false,
    createdAt: new Date().toISOString()
  });
  save();
  render();
}

function toggleDone(id) {
  todos = todos.map(t => (t.id === id ? { ...t, done: !t.done } : t));
  save();
  render();
}

function deleteTodo(id) {
  if (!confirm('Hapus tugas ini?')) return;
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function clearAll() {
  if (!confirm('Hapus semua tugas?')) return;
  todos = [];
  save();
  render();
}

function parseDate(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setHours(0, 0, 0, 0);
  return date;
}

function filterTodos(mode) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return todos
    .filter(t => {
      if (mode === 'all') return true;
      if (mode === 'completed') return t.done;
      const taskDate = parseDate(t.date);
      if (mode === 'today') return taskDate.getTime() === today.getTime();
      if (mode === 'upcoming') return taskDate > today && !t.done;
      return true;
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date)) return dateStr;
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function escapeHtml(text) {
  return text
    .replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
}

function render() {
  const mode = filterEl.value;
  const items = filterTodos(mode);
  totalCountEl.textContent = todos.length;

  if (items.length === 0) {
    listEl.innerHTML = `
      <div class="bg-white p-6 rounded-lg shadow text-slate-500 text-center">
        Tidak ada tugas pada filter <b>${mode}</b>.
      </div>`;
    return;
  }

  listEl.innerHTML = items
    .map(
      t => `
    <article class="bg-white p-4 rounded-lg shadow flex items-start justify-between gap-3" data-id="${t.id}">
      <div class="flex items-start gap-3">
        <input type="checkbox" ${t.done ? 'checked' : ''} class="mt-1 task-check" />
        <div>
          <h3 class="font-medium text-slate-800 todo-desc ${t.done ? 'completed' : ''}">
            ${escapeHtml(t.text)}
          </h3>
          <div class="text-xs text-slate-500">
            Tanggal: ${formatDate(t.date)} • Dibuat: ${new Date(t.createdAt).toLocaleString('id-ID')}
          </div>
        </div>
      </div>
      <button class="btn-delete px-3 py-1 rounded bg-rose-100 text-rose-600 hover:bg-rose-200">
        Hapus
      </button>
    </article>`
    )
    .join('');
}

// Delegasi event untuk checkbox & tombol hapus
listEl.addEventListener('click', e => {
  const article = e.target.closest('article[data-id]');
  if (!article) return;
  const id = article.dataset.id;

  if (e.target.classList.contains('btn-delete')) {
    deleteTodo(id);
  } else if (e.target.classList.contains('task-check')) {
    toggleDone(id);
  }
});

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate()) return;
  addTodo(input.value, dateInput.value);
  input.value = '';
  dateInput.value = '';
});

filterEl.addEventListener('change', render);
clearAllBtn.addEventListener('click', clearAll);

// Initial render
render();
