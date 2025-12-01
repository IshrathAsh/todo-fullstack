// server.js - simple Express API using file-based JSON storage

import express from 'express';
import cors from 'cors';
import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// ESM-compatible __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, 'todos.json');

const app = express();
app.use(cors());           // allow cross-origin requests (dev)
app.use(express.json());   // parse JSON bodies

// Utility: read todos.json and parse into JS array
async function readTodos() {
  try {
    const raw = await readFile(DB_PATH, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    if (err.code === 'ENOENT') return []; // file not found -> empty
    throw err;
  }
}

// Utility: write JS array to todos.json (pretty-printed)
async function writeTodos(todos) {
  await writeFile(DB_PATH, JSON.stringify(todos, null, 2), 'utf8');
}

// GET /api/todos - return the list of todos
app.get('/api/todos', async (req, res) => {
  const todos = await readTodos();
  res.json(todos);
});

// POST /api/todos - create a new todo
app.post('/api/todos', async (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'text is required' });
  }

  const todos = await readTodos();
  const newTodo = {
    id: Date.now().toString(),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.unshift(newTodo);      // put newest first
  await writeTodos(todos);
  res.status(201).json(newTodo);
});

// PUT /api/todos/:id - update a todo (text and/or completed)
app.put('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  const { text, completed } = req.body;
  const todos = await readTodos();
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });

  if (typeof text === 'string') todos[idx].text = text.trim();
  if (typeof completed === 'boolean') todos[idx].completed = completed;
  todos[idx].updatedAt = new Date().toISOString();
  await writeTodos(todos);
  res.json(todos[idx]);
});

// DELETE /api/todos/:id - remove a todo
app.delete('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  const todos = await readTodos();
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  const removed = todos.splice(idx, 1)[0];
  await writeTodos(todos);
  res.json(removed);
});

// start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Todo API running on http://localhost:${PORT}`));
