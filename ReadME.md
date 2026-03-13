# Todo MVC

A todo app built with vanilla JavaScript using the MVC pattern.

## Features
- Add, delete, edit, and toggle todos
- Data persists on page refresh using localStorage
- Fetches initial data from DummyJSON API

## How to Run
- Clone the repo
- Open with Live Server or run `http-server .`

## API
Uses [DummyJSON](https://dummyjson.com/docs/todos) for fake REST API calls.

## Key JavaScript Concepts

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

## Tech
HTML, CSS, Vanilla JavaScript
