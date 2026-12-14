# 📚 BookSphere

BookSphere is a full-stack web application for tracking books, organizing a personal reading shelf, and logging past reading history.

## ✨ Features
* **Personal Bookshelf:** Save and manage books on your custom shelf.
* **Reading Status Tags & Filters:** Organize and filter books by reading status.
* **Reading History:** Track previously read books and past reading activity.
* **REST API Backend:** Lightweight Express server handling shelf and history endpoints.

## 🛠️ Tech Stack
* **Frontend:** React, Vite (`client/`)
* **Backend:** Node.js, Express, CORS (`server/`)

## 📁 Project Structure
```text
booksphere/
├── client/          # Frontend application (Vite + React)
├── server/          # Backend Express API
│   └── index.js     # API routes (/api/shelf, etc.)
└── .gitignore
```

## 🚀 Getting Started

### 1. Clone the repository
Copy the repository URL from the **Code** button above and run:
```bash
git clone <your-repository-url>
cd booksphere
```

### 2. Run the Backend Server
```bash
cd server
npm install
node index.js
```

### 3. Run the Frontend Client
Open a new terminal window and run:
```bash
cd client
npm install
npm run dev
```
The frontend will be available at `http://localhost:5173`.
