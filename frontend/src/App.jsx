import React from 'react';
import TodoApp from './components/TodoApp';
import { Calendar } from "/components/ui/calendar";

export default function App() {
  return (
    <div style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ textAlign: 'center' }}>Todos</h1>
      <TodoApp />
    </div>
  );
}
export function CalendarDemo() {
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      className="rounded-md border shadow-sm"
      captionLayout="dropdown"
    />
  )
}
Blocks
