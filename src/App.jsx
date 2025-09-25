import React, { useState } from "react";
import { Provider, useSelector, useDispatch } from "react-redux";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import "bootstrap/dist/css/bootstrap.min.css";
import { X } from "react-bootstrap-icons";
<link rel="App.css" href="" />
// --------- Utilities ----------
const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// --------- Redux Slice ----------
const loadFromLocal = () => {
  try {
    const raw = localStorage.getItem("todo_app_v5");
    return raw ? JSON.parse(raw) : { tasks: [] };
  } catch {
    return { tasks: [] };
  }
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState: loadFromLocal(),
  reducers: {
    addTask: (state, action) => {
      state.tasks.push({
        id: genId(),
        title: action.payload,
        completed: false,
      });
    },
    toggleTask: (state, action) => {
      const task = state.tasks.find((t) => t.id === action.payload);
      if (task) task.completed = !task.completed;
    },
    deleteTask: (state, action) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },
  },
});

const { addTask, toggleTask, deleteTask } = tasksSlice.actions;

const store = configureStore({
  reducer: { tasksState: tasksSlice.reducer },
});

store.subscribe(() => {
  localStorage.setItem(
    "todo_app_v5",
    JSON.stringify(store.getState().tasksState)
  );
});

// --------- Components ----------
function TaskInput({ onAdd }) {
  const [value, setValue] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    onAdd(value.trim());
    setValue("");
  };

  return (
    <form onSubmit={handleAdd} className="input-group mb-4">
      <input
        type="text"
        className="form-control"
        placeholder="Add new task"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button className="btn btn-dark" type="submit">
        +
      </button>
    </form>
  );
}

function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div className="d-flex align-items-center justify-content-between border rounded p-2 mb-2 bg-white">
      <div className="form-check">
        <input
          className="form-check-input"
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          id={task.id}
          style={{
            accentColor: "gray",
           }}
        />
        <label
          htmlFor={task.id}
          className={`form-check-label ms-2 ${
            task.completed ? "text-decoration-line-through text-muted" : ""
          }`}
        >
          {task.title}
        </label>
      </div>
      <button
  onClick={() => onDelete(task.id)}
  style={{
    background: "none",
    border: "none",
    color: "black",
    fontSize: "18px",
    cursor: "pointer",
    lineHeight: "18px",
  }}
>
  ×
</button>

    </div>
  );
}

function AppContent() {
  const dispatch = useDispatch();
  const tasks = useSelector((s) => s.tasksState.tasks);
  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 vw-100 bg-light">
      <div
        className="card shadow-lg p-4 mx-auto"
        style={{ maxWidth: "500px", width: "100%" }}
      >
        <h3 className="text-center mb-4 fw-bold text-secondary">Your To Do</h3>

        <TaskInput onAdd={(title) => dispatch(addTask(title))} />

        <div style={{ maxHeight: "300px", overflowY: "auto" }}>
          {tasks.length === 0 ? (
            <p className="text-center text-muted">No tasks yet</p>
          ) : (
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={(id) => dispatch(toggleTask(id))}
                onDelete={(id) => dispatch(deleteTask(id))}
              />
            ))
          )}
        </div>

        <div className="mt-3 fst-italic text-muted small">
          Your remaining todos: <b>{remaining}</b>
        </div>
        <div className="mt-2 text-muted small fst-italic text-center">
          "Doing what you love is the cornerstone of having abundance in your
          life." - Wayne Dyer
        </div>
      </div>
    </div>
  );
}


export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
