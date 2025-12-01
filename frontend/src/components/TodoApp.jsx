import React, { useState } from 'react';
import useTodos from '../hooks/useTodos';

function AddTodo({ onAdd }) {
  const [text, setText] = useState('');
  function submit(e) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onAdd(t);
    setText('');
  }
  return (
    <form onSubmit={submit} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
      <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a todo" />
      <button type="submit">Add</button>
    </form>
  );
}

function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderBottom: '1px solid #eee' }}>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input type="checkbox" checked={todo.completed} onChange={() => onToggle(todo.id)} />
        <span style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>{todo.text}</span>
      </label>
      <div>
        <button onClick={() => onDelete(todo.id)} aria-label="delete">Delete</button>
      </div>
    </li>
  );
}

export default function TodoApp() {
  const { todos, loading, error, addTodo, toggleTodo, removeTodo } = useTodos();

  return (
    <div>
      <AddTodo onAdd={addTodo} />
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {todos.map(t => (
          <TodoItem key={t.id} todo={t} onToggle={toggleTodo} onDelete={removeTodo} />
        ))}
      </ul>
      {todos.length === 0 && !loading && <p>No todos — add one.</p>}
    </div>
  );
}
