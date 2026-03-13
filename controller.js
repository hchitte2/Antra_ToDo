// ============================================================
//  CONTROLLER — controller.js
//
//  Connects Model and View.
//  Handles all user actions by:
//  1. Calling Model to update data
//  2. Calling View to re-render
//
//  Model and View never talk to each other directly.
// ============================================================

const Controller = ((model, view) => {

  // ── Re-render both lists from current model state ─────────
  function _refresh() {
    view.render(model.getPending(), model.getCompleted());
  }

  // ── Handlers ──────────────────────────────────────────────
  async function handleAdd(text) {
    if (!text) return;
    try {
      await model.addTodo(text);
      view.clearInput();
      _refresh();
    } catch (err) {
      alert("Failed to add todo: " + err.message);
    }
  }

  async function handleListAction({ action, id, newText }) {
    try {
      if (action === "delete") {
        await model.deleteTodo(id);
        _refresh();
      }
      if (action === "toggle") {
        await model.toggleTodo(id);
        _refresh();
      }
      if (action === "edit") {
        await model.editTodo(id, newText);
        _refresh();
      }
    } catch (err) {
      console.error("Action failed:", err.message);
    }
  }

  // ── Init ──────────────────────────────────────────────────
  async function init() {
    try {
      await model.fetchAll();
      _refresh();

      // Wire up events
      view.bindAdd(handleAdd);
      view.bindListActions(handleListAction);
    } catch (err) {
      console.error("Init failed:", err.message);
    }
  }

  return { init };

})(Model, View);

Controller.init();
