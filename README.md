# FullStack Project 5 — Advanced React App

A full-stack SPA built with **React + Vite** and **JSON-Server** as a local REST backend.

---

## 🚀 Getting Started

> **You need two separate terminals.**

### Terminal 1 — Backend (JSON-Server)

```bash
npm run server
```

Starts JSON-Server on **http://localhost:3001** watching `db.json`.

### Terminal 2 — Frontend (React / Vite)

```bash
npm run dev
```

Opens the app at **http://localhost:5173**.

---

## 🔑 Default Login Credentials

Username = `username` field, Password = `website` field from JSONPlaceholder.

| Username | Password (website) |
|---|---|
| Bret | hildegard.org |
| Antonette | anastasia.net |
| Samantha | ramiro.info |
| Karianne | kale.biz |
| Kamren | demarco.info |

---

## 📋 Features

| Feature | Details |
|---|---|
| **Auth** | Login (username + website as password), 2-step Registration |
| **Session** | Persisted in `localStorage` — survives page refresh |
| **Last Path** | Restored after refresh |
| **Todos** | List, search, sort (ID/Title/Status), add, toggle, delete |
| **Posts** | All Posts / My Posts toggle (URL query param), add, edit, delete |
| **Comments** | Per-post, add/edit/delete own comments (matched by email) |
| **Albums** | List with preview images |
| **Photos** | Progressive loading — 12 at a time with "Load More" |
| **Caching** | In-memory TTL cache (5 min) — no redundant API calls |
| **Privacy** | Typing another user's ID in the URL redirects back |
| **Informative URLs** | `/users/:id/albums/:id/photos` |

---

## 🗂 Project Structure

```
src/
├── api/api.js             # All fetch helpers
├── cache/cache.js         # In-memory TTL cache
├── context/AuthContext.jsx
├── components/Layout/
│   ├── Navbar.jsx
│   └── ProtectedRoute.jsx
└── pages/
    ├── LoginPage.jsx
    ├── RegisterPage.jsx
    ├── HomePage.jsx
    ├── InfoPage.jsx
    ├── TodosPage.jsx
    ├── PostsPage.jsx
    ├── PostDetailPage.jsx
    ├── AlbumsPage.jsx
    └── PhotosPage.jsx
```

---

## 🔧 Re-seed the database

If you need to reset all data to the JSONPlaceholder defaults:

```bash
node seed.js
```
