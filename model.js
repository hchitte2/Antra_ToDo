// ============================================================
//  MODEL — model.js
//
//  Owns all data and all API calls.
//  Zero DOM. Zero rendering.
//
//  dummyjson is a fake API — it returns success responses
//  but does NOT actually persist data on their server.
//  So after every successful API call, we update our local
//  state ourselves and also save to localStorage.
// ============================================================

const Model = (() => {

  const BASE_URL = "https://dummyjson.com/todos";

  // ── In-memory state ──────────────────────────────────────
  let todos = []; // single source of truth

  // ── localStorage helpers ─────────────────────────────────
  function saveToStorage() {
    localStorage.setItem("todos", JSON.stringify(todos));
  }

  function loadFromStorage() {
    const stored = localStorage.getItem("todos");
    return stored ? JSON.parse(stored) : null;
  }

  // ── Getters ───────────────────────────────────────────────
  function getPending() {
    return todos.filter((t) => !t.completed);
  }

  function getCompleted() {
    return todos.filter((t) => t.completed);
  }

  // ── FETCH all todos from API (or localStorage) ────────────
  async function fetchAll() {
    // If localStorage has data, use it (bonus persistence)
    const stored = loadFromStorage();
    if (stored && stored.length > 0) {
      todos = stored;
      return;
    }

    // Otherwise fetch from API
    const res = await fetch(`${BASE_URL}?limit=20&skip=0`);
    if (!res.ok) throw new Error("Failed to fetch todos");
    const data = await res.json();
    todos = data.todos;
    saveToStorage();
  }

  // ── ADD a new todo ────────────────────────────────────────
  async function addTodo(text) {
    const res = await fetch(`${BASE_URL}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        todo: text,
        completed: false,
        userId: 1,
      }),
    });
    if (!res.ok) throw new Error("Failed to add todo");
    const newTodo = await res.json();

    // dummyjson returns a fake id — make it unique locally
    newTodo.id = Date.now();

    // update local state
    todos.unshift(newTodo);
    saveToStorage();
    return newTodo;
  }

  // ── DELETE a todo ─────────────────────────────────────────
  async function deleteTodo(id) {
    const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    // dummyjson may 404 on our locally-generated ids — that's ok
    // we still update local state regardless
    todos = todos.filter((t) => t.id !== id);
    saveToStorage();
  }

  // ── TOGGLE completed ──────────────────────────────────────
  async function toggleTodo(id) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    const newCompleted = !todo.completed;

    await fetch(`${BASE_URL}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: newCompleted }),
    });
    // update local regardless of fake API response
    todo.completed = newCompleted;
    saveToStorage();
  }

  // ── EDIT todo text ────────────────────────────────────────
  async function editTodo(id, newText) {
    if (!newText.trim()) return;

    await fetch(`${BASE_URL}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todo: newText.trim() }),
    });
    // update local regardless
    const todo = todos.find((t) => t.id === id);
    if (todo) {
      todo.todo = newText.trim();
      saveToStorage();
    }
  }

  return {
    fetchAll,
    addTodo,
    deleteTodo,
    toggleTodo,
    editTodo,
    getPending,
    getCompleted,
  };

})();
