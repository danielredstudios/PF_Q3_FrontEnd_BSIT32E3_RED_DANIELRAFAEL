import { useState } from 'react';
import './index.css';

// Check your .NET console to confirm the port (usually 5000, 5001, or 5031-5200 for newer .NET versions)
const API_BASE_URL = 'http://localhost:5031/api/todo';

function App() {
  // ADVANCED useState USE-CASE: A single, comprehensive state object.
  const [state, setState] = useState({
    todos: [],
    isLoading: false,
    error: null,
    newTaskInput: ''
  });

  // Helper to partially update state
  const updateState = (updates) => {
    setState((prevState) => ({ ...prevState, ...updates }));
  };

  // 1. READ: Manual Fetch (No useEffect allowed!)
  const loadTodos = async () => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Failed to fetch todos.');
      const data = await response.json();
      updateState({ todos: data, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 2. CREATE
  const addTodo = async (e) => {
    e.preventDefault();
    if (!state.newTaskInput.trim()) return;
    updateState({ isLoading: true, error: null });
    try {
      const newTodo = { task: state.newTaskInput, isCompleted: false };
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });
      if (!response.ok) throw new Error('Failed to create todo.');
      
      const createdTodo = await response.json();
      
      // Update local state without re-fetching everything
      updateState({
        todos: [...state.todos, createdTodo],
        newTaskInput: '',
        isLoading: false
      });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 3. UPDATE
  const toggleCompletion = async (todo) => {
    updateState({ isLoading: true, error: null });
    try {
      const updatedTodo = { ...todo, isCompleted: !todo.isCompleted };
      const response = await fetch(`${API_BASE_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo),
      });
      if (!response.ok) throw new Error('Failed to update todo.');

      const updatedTodos = state.todos.map((t) => t.id === todo.id ? updatedTodo : t);
      updateState({ todos: updatedTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 4. DELETE (Challenge Activity)
  const deleteTodo = async (id) => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete todo.');

      const updatedTodos = state.todos.filter((t) => t.id !== id);
      updateState({ todos: updatedTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Advanced Todo List</h1>
        <p className="subtitle">Focusing on modern state management</p>
      </header>
      
      <div className="controls">
        <button className="btn btn-secondary" onClick={loadTodos} disabled={state.isLoading}>
          {state.isLoading ? (
            'Loading...'
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path>
                <polyline points="21 3 21 8 16 8"></polyline>
              </svg>
              Load Data from API
            </>
          )}
        </button>
      </div>

      {state.error && <div className="error-message">Error: {state.error}</div>}

      <form className="add-todo-form" onSubmit={addTodo}>
        <input
          type="text"
          placeholder="What needs to be done?"
          value={state.newTaskInput}
          onChange={(e) => updateState({ newTaskInput: e.target.value })}
          disabled={state.isLoading}
        />
        <button className="btn btn-primary" type="submit" disabled={state.isLoading || !state.newTaskInput.trim()}>
          Add Task
        </button>
      </form>

      <ul className="todo-list">
        {state.todos.length === 0 && !state.isLoading && <li className="empty-state">No tasks loaded.</li>}
        {state.todos.map((todo) => (
          <li key={todo.id} className={`todo-item ${todo.isCompleted ? 'completed' : ''}`}>
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={todo.isCompleted}
                onChange={() => toggleCompletion(todo)}
                disabled={state.isLoading}
              />
              <span className="checkmark"></span>
            </label>
            <span className="task-text">{todo.task}</span>
            <button 
              className="btn btn-delete" 
              onClick={() => deleteTodo(todo.id)} 
              disabled={state.isLoading}
              aria-label="Delete task"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
