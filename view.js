const View = (() => {

  // cache DOM refs once
  const input         = document.getElementById("todo-input");
  const submitBtn     = document.getElementById("submit-btn");
  const pendingList   = document.getElementById("pending-list");
  const completedList = document.getElementById("completed-list");

  // builds one <li> — layout differs based on which list it belongs to
  function _createItem(todo, isPending) {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.id = todo.id; // store id on the element for event delegation

    const moveBtn = document.createElement("button");
    moveBtn.className = `btn btn-move ${isPending ? "btn-right" : "btn-left"}`;
    moveBtn.dataset.action = "toggle";
    moveBtn.innerHTML = isPending ? "&#8594;" : "&#8592;"; // → or ←

    const textSpan = document.createElement("span");
    textSpan.className = "todo-text";
    textSpan.textContent = todo.todo;

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input hidden"; // hidden until edit mode
    editInput.value = todo.todo;

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-edit";
    editBtn.dataset.action = "edit";
    editBtn.innerHTML = "&#9998;"; // pencil

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.innerHTML = "&#128465;"; // trash

    // pending: [text][edit][delete][→]   completed: [←][text][edit][delete]
    if (isPending) {
      li.append(textSpan, editInput, editBtn, deleteBtn, moveBtn);
    } else {
      li.append(moveBtn, textSpan, editInput, editBtn, deleteBtn);
    }

    return li;
  }

  // wipe both lists and re-render from scratch
  function render(pending, completed) {
    pendingList.replaceChildren();
    completedList.replaceChildren();
    pending.forEach((todo) => pendingList.appendChild(_createItem(todo, true)));
    completed.forEach((todo) => completedList.appendChild(_createItem(todo, false)));
  }

  function clearInput() {
    input.value = "";
    input.focus();
  }

  function getInputValue() {
    return input.value.trim();
  }

  // swap text span for input field, pencil becomes checkmark
  function showEditMode(li) {
    li.querySelector(".todo-text").classList.add("hidden");
    const editInput = li.querySelector(".edit-input");
    editInput.classList.remove("hidden");
    editInput.focus();
    editInput.select();
    li.querySelector(".btn-edit").innerHTML = "&#10003;"; // checkmark = save
    li.querySelector(".btn-edit").dataset.action = "save";
  }

  // swap back to text span, restore pencil icon
  function hideEditMode(li, newText) {
    const textSpan = li.querySelector(".todo-text");
    if (newText) textSpan.textContent = newText;
    textSpan.classList.remove("hidden");
    li.querySelector(".edit-input").classList.add("hidden");
    li.querySelector(".btn-edit").innerHTML = "&#9998;";
    li.querySelector(".btn-edit").dataset.action = "edit";
  }

  // wire submit button and Enter key
  function bindAdd(handler) {
    submitBtn.addEventListener("click", () => handler(getInputValue()));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handler(getInputValue());
    });
  }

  // one listener per list handles all button clicks via event delegation
  // passes { action, id, newText } up to Controller
  function bindListActions(handler) {
    function handleClick(e) {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;

      const li     = btn.closest(".todo-item");
      const id     = parseInt(li.dataset.id);
      const action = btn.dataset.action;

      if (action === "delete") handler({ action: "delete", id });
      if (action === "toggle") handler({ action: "toggle", id });
      if (action === "edit")   showEditMode(li); // UI only — no handler yet
      if (action === "save") {
        const newText = li.querySelector(".edit-input").value;
        hideEditMode(li, newText);
        handler({ action: "edit", id, newText }); // now tell Controller
      }
    }

    pendingList.addEventListener("click", handleClick);
    completedList.addEventListener("click", handleClick);
  }

  return {
    render,
    clearInput,
    getInputValue,
    bindAdd,
    bindListActions,
  };

})();