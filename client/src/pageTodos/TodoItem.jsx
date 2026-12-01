import { useState } from "react";
import { updateTodo, removeTodo } from "../api/todosApi";
import "../css/todoItem.css";

export default function TodoItem({ todo, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempTitle, setTempTitle] = useState(todo.title);

  const toggleStatus = async () => {
    try {
      const updatedStatus = !todo.completed;
      await updateTodo(todo.id, { completed: updatedStatus });
      onUpdate(todo.id, { completed: updatedStatus });
    } catch {
      alert("שגיאה בעדכון הסטטוס");
    }
  };

  const saveTitle = async () => {
    if (!tempTitle.trim()) return setIsEditing(false);
    try {
      await updateTodo(todo.id, { title: tempTitle });
      onUpdate(todo.id, { title: tempTitle });
      setIsEditing(false);
    } catch {
      alert("שגיאה בעדכון הכותרת");
    }
  };

  const handleDelete = async () => {
    try {
      await removeTodo(todo.id);
      onDelete(todo.id);
    } catch {
      alert("שגיאה במחיקה");
    }
  };

  return (
    <div className="list-item">
      <div style={{ display: "flex", alignItems: "center", gap: "15px", flex: 1 }}>
        <span style={{ fontSize: "0.7rem", color: "#ddd", minWidth: "20px" }}>
          {todo.id}
        </span>

        <input
          type="checkbox"
          className="custom-checkbox"
          checked={todo.completed}
          onChange={toggleStatus}
        />

        {isEditing ? (
          <input
            className="clean-input"
            style={{ padding: "2px 5px", fontSize: "1rem", width: "70%" }}
            value={tempTitle}
            onChange={(e) => setTempTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => e.key === "Enter" && saveTitle()}
            autoFocus
          />
        ) : (
          <span
            className="todo-text"
            onDoubleClick={() => setIsEditing(true)}
          >
            {todo.title}
          </span>
        )}
      </div>

      <div className="actions">
        <button className="btn-text" onClick={() => setIsEditing(!isEditing)}>ערוך</button>
        <button className="btn-text" onClick={handleDelete}>מחק</button>
      </div>
    </div>
  );
}
