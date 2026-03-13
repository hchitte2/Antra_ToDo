const Model = (() => {

  const BASE_URL = "https://dummyjson.com/todos";

  let todos = []; // single source of truth

  // localStorage helpers
  function saveToStorage() {
    localStorage.setItem("todos", JSON.stringify(todos));
  }

  function loadFromStorage() {
    const stored = localStorage.getItem("todos");
    return stored ? JSON.parse(stored) : null;
  }

  // return only pending / completed todos
  function getPending() {
    return todos.filter((t) => !t.completed);
  }

  function getCompleted() {
    return todos.filter((t) => t.completed);
  }

  // load from localStorage if available, otherwise fetch from API
  async function fetchAll() {
    const stored = loadFromStorage();
    if (stored && stored.length > 0) {
      todos = stored;
      return;
    }
    const res = await fetch(`${BASE_URL}?limit=20&skip=0`);
    if (!res.ok) throw new Error("Failed to fetch todos");
    const data = await res.json();
    todos = data.todos;
    saveToStorage();
  }

  // POST new todo to API, then prepend to local state
  async function addTodo(text) {
    const res = await fetch(`${BASE_URL}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todo: text, completed: false, userId: 1 }),
    });
    if (!res.ok) throw new Error("Failed to add todo");
    const newTodo = await res.json();
    newTodo.id = Date.now(); // use unique local id since dummyjson doesn't persist
    todos.unshift(newTodo);
    saveToStorage();
    return newTodo;
  }

  // DELETE request — update local state regardless of API response
  async function deleteTodo(id) {
    await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    todos = todos.filter((t) => t.id !== id);
    saveToStorage();
  }

  // PATCH completed status — flip the boolean locally after API call
  async function toggleTodo(id) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    const newCompleted = !todo.completed;
    await fetch(`${BASE_URL}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: newCompleted }),
    });
    todo.completed = newCompleted;
    saveToStorage();
  }

  // PATCH todo text — update local state after API call
  async function editTodo(id, newText) {
    if (!newText.trim()) return;
    await fetch(`${BASE_URL}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todo: newText.trim() }),
    });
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