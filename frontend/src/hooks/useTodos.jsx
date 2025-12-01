import { useEffect, useState } from 'react';

const API = '/api/todos'; // proxied to backend during dev

export default function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchTodos() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      setError(err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchTodos(); }, []);

  async function addTodo(text) {
    const body = { text };
    const temp = { id: 'temp-' + Date.now(), text, completed: false, createdAt: new Date().toISOString() };
    setTodos(prev => [temp, ...prev]); // optimistic add
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('Create failed');
      const saved = await res.json();
      setTodos(prev => prev.map(t => (t.id === temp.id ? saved : t)));
    } catch (err) {
      setTodos(prev => prev.filter(t => t.id !== temp.id)); // rollback
      setError(err.message || 'Create failed');
    }
  }

  async function toggleTodo(id) {
    const target = todos.find(t => t.id === id);
    if (!target) return;
    const updated = { ...target, completed: !target.completed };
    setTodos(prev => prev.map(t => (t.id === id ? updated : t))); // optimistic
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: updated.completed })
      });
      if (!res.ok) throw new Error('Update failed');
      const saved = await res.json();
      setTodos(prev => prev.map(t => (t.id === id ? saved : t)));
    } catch (err) {
      setTodos(prev => prev.map(t => (t.id === id ? target : t))); // rollback
      setError(err.message || 'Update failed');
    }
  }

  async function removeTodo(id) {
    const backup = todos;
    setTodos(prev => prev.filter(t => t.id !== id)); // optimistic remove
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
    } catch (err) {
      setTodos(backup); // rollback
      setError(err.message || 'Delete failed');
    }
  }

  return { todos, loading, error, fetchTodos, addTodo, toggleTodo, removeTodo };
}
