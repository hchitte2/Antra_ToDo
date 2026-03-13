// ============================================================
//  VIEW — view.js
//
//  Owns ALL DOM operations.
//  Zero business logic. Zero API calls. Zero data mutation.
//
//  Exposes:
//  - render(pending, completed) — called by Controller to update UI
//  - bindXxx(handler)           — called by Controller to wire events
// ============================================================

const View = (() => {

  // ── DOM refs (cached once) ────────────────────────────────
  const input        = document.getElementById("todo-input");
  const submitBtn    = document.getElementById("submit-btn");
  const pendingList  = document.getElementById("pending-list");
  const completedList= document.getElementById("completed-list");

  // ── Build one <li> for a todo item ───────────────────────
  function _createItem(todo, isPending) {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.id = todo.id;

    // Move button (arrow direction depends on which list)
    const moveBtn = document.createElement("button");
    moveBtn.className = `btn btn-move ${isPending ? "btn-right" : "btn-left"}`;
    moveBtn.dataset.action = "toggle";
    moveBtn.innerHTML = isPending ? "&#8594;" : "&#8592;"; // → or ←

    // Todo text span
    const textSpan = document.createElement("span");
    textSpan.className = "todo-text";
    textSpan.textContent = todo.todo;

    // Inline edit input (hidden by default)
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input hidden";
    editInput.value = todo.todo;

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-edit";
    editBtn.dataset.action = "edit";
    editBtn.innerHTML = "&#9998;"; // pencil icon

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.innerHTML = "&#128465;"; // trash icon

    // Layout: pending → [text][edit][delete][→]
    //         completed → [←][text][edit][delete]
    if (isPending) {
      li.append(textSpan, editInput, editBtn, deleteBtn, moveBtn);
    } else {
      li.append(moveBtn, textSpan, editInput, editBtn, deleteBtn);
    }

    return li;
  }

  // ── RENDER both lists ─────────────────────────────────────
  function render(pending, completed) {
    pendingList.replaceChildren();
    completedList.replaceChildren();

    pending.forEach((todo) => {
      pendingList.appendChild(_createItem(todo, true));
    });

    completed.forEach((todo) => {
      completedList.appendChild(_createItem(todo, false));
    });
  }

  // ── Clear the input field ─────────────────────────────────
  function clearInput() {
    input.value = "";
    input.focus();
  }

  // ── Get current input value ───────────────────────────────
  function getInputValue() {
    return input.value.trim();
  }

  // ── Switch a todo item into edit mode ─────────────────────
  function showEditMode(li) {
    li.querySelector(".todo-text").classList.add("hidden");
    const editInput = li.querySelector(".edit-input");
    editInput.classList.remove("hidden");
    editInput.focus();
    editInput.select();
    li.querySelector(".btn-edit").innerHTML = "&#10003;"; // checkmark = save
    li.querySelector(".btn-edit").dataset.action = "save";
  }

  // ── Switch a todo item back to normal mode ────────────────
  function hideEditMode(li, newText) {
    const textSpan = li.querySelector(".todo-text");
    if (newText) textSpan.textContent = newText;
    textSpan.classList.remove("hidden");
    li.querySelector(".edit-input").classList.add("hidden");
    li.querySelector(".btn-edit").innerHTML = "&#9998;"; // back to pencil
    li.querySelector(".btn-edit").dataset.action = "edit";
  }

  // ============================================================
  //  BIND METHODS
  //  View wires events but does NOT decide what happens.
  //  It just collects the data and calls the handler.
  // ============================================================

  // Add todo
  function bindAdd(handler) {
    submitBtn.addEventListener("click", () => handler(getInputValue()));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handler(getInputValue());
    });
  }

  // Delete, Toggle, Edit, Save — all via event delegation
  // ONE listener on each list container handles ALL button clicks
  function bindListActions(handler) {
    function handleClick(e) {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;

      const li     = btn.closest(".todo-item");
      const id     = parseInt(li.dataset.id);
      const action = btn.dataset.action;

      if (action === "delete") {
        handler({ action: "delete", id });
      }

      if (action === "toggle") {
        handler({ action: "toggle", id });
      }

      if (action === "edit") {
        showEditMode(li);
        // no handler call yet — wait for save
      }

      if (action === "save") {
        const newText = li.querySelector(".edit-input").value;
        hideEditMode(li, newText);
        handler({ action: "edit", id, newText });
      }
    }

    // ONE listener per list — covers all current AND future items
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
