# Todo MVC — DummyJSON API

A vanilla JavaScript Todo application built with the **MVC (Model-View-Controller)** pattern. No frameworks, no libraries — just HTML, CSS, and JavaScript.

---

## Live Demo

Open `index.html` in a browser via a local server.

---

## Features

- ✅ **Add** a new todo via input + submit button or Enter key
- ❌ **Delete** any todo item
- 🔁 **Toggle** between Pending and Completed lists
- ✏️ **Edit** todo text inline
- 💾 **LocalStorage persistence** — todos survive page refresh
- 🌐 **API integration** — fetches real data from DummyJSON on first load

---

## File Structure

```
todo-mvc/
├── index.html       # Markup — two-column layout, input form
├── style.css        # Styles — matching demo layout
├── model.js         # Data layer — API calls, localStorage, state
├── view.js          # UI layer — DOM rendering, event binding
├── controller.js    # Glue layer — connects Model and View
└── README.md
```

---

## Architecture — MVC Pattern

### Model (`model.js`)
- Single source of truth — owns the `todos` array
- All API calls live here (GET, POST, PATCH, DELETE)
- Reads/writes localStorage after every change
- Zero DOM interaction

### View (`view.js`)
- Owns all DOM operations — rendering, updates, animations
- Exposes `render()` and `bindXxx()` methods
- Uses **Event Delegation** — one listener per list container handles all button clicks
- Zero business logic, zero API calls

### Controller (`controller.js`)
- Connects Model and View — neither talks to the other directly
- Calls Model to update data, then calls View to re-render
- One handler per user action
- Single `_refresh()` method as the re-render entry point

```
User Action → View fires event → Controller handles →
Model updates data → Controller calls View → DOM re-renders
```

---

## API Endpoints Used

All requests go to [DummyJSON](https://dummyjson.com/docs/todos) — a free fake REST API.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/todos?limit=20&skip=0` | Load initial todos |
| POST | `/todos/add` | Add a new todo |
| PATCH | `/todos/:id` | Toggle completed / Edit text |
| DELETE | `/todos/:id` | Delete a todo |

> **Note:** DummyJSON simulates responses but does not persist data on their server. All state is managed locally in memory and `localStorage`.

---

## LocalStorage

On every data change the app saves the full `todos` array to `localStorage` under the key `todos`.

On page load:
1. Check localStorage — if data exists, use it
2. If empty, fetch from DummyJSON API

To reset and fetch fresh API data:

```
DevTools → Application → Local Storage → right click todos → Delete → Refresh
```

---

## How to Run

Option 1 — http-server**
```bash
npm install -g http-server
http-server .
```
Open `http://localhost:8080`


Option 2 — VS Code Live Server**
Right click `index.html` → Open with Live Server

---

## Key JavaScript Concepts Demonstrated

| Concept | Where |
|---|---|
| MVC Pattern | Entire app structure |
| IIFE Module Pattern | `Model`, `View`, `Controller` all wrapped in IIFEs |
| Async/Await | All API calls in `model.js` |
| Event Delegation | One `click` listener per list in `view.js` |
| localStorage | `saveToStorage()` / `loadFromStorage()` in `model.js` |
| DOM Manipulation | `view.js` — `createElement`, `replaceChildren`, `classList` |
| data-* attributes | `data-action`, `data-id` on buttons for delegation |
| Error Handling | `try/catch` in all controller handlers |

---



## Tech Stack

- Vanilla JavaScript (ES2020+)
- HTML5
- CSS3
- [DummyJSON REST API](https://dummyjson.com)
- No frameworks, no build tools