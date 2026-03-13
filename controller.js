const Controller = ((model, view) => {

  // re-render both lists from current state
  function _refresh() {
    view.render(model.getPending(), model.getCompleted());
  }

  // called when user submits a new todo
  async function handleAdd(text) {
    if (!text) return;
    try {
      await model.addTodo(text);  // POST to API + update local state
      view.clearInput();
      _refresh();
    } catch (err) {
      alert("Failed to add todo: " + err.message);
    }
  }

  // called when user clicks any action button (delete / toggle / edit)
  // view sends back { action, id, newText } via event delegation
  async function handleListAction({ action, id, newText }) {
    try {
      if (action === "delete") {
        await model.deleteTodo(id);   // DELETE request
        _refresh();
      }
      if (action === "toggle") {
        await model.toggleTodo(id);   // PATCH completed status
        _refresh();
      }
      if (action === "edit") {
        await model.editTodo(id, newText);  // PATCH todo text
        _refresh();
      }
    } catch (err) {
      console.error("Action failed:", err.message);
    }
  }

  // entry point — fetch data, render, then wire up all events
  async function init() {
    try {
      await model.fetchAll();  // load from localStorage or API
      _refresh();
      view.bindAdd(handleAdd);
      view.bindListActions(handleListAction);
    } catch (err) {
      console.error("Init failed:", err.message);
    }
  }

  return { init };

})(Model, View);

Controller.init();