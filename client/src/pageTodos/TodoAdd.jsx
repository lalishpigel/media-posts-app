import { useState } from "react";
import { createTodo } from "../api/todosApi";
import AddItem from "../components/AddItem";

export default function TodoAdd({ userId, onAdd }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (data) => {
    if (!data.title.trim()) {
      setError("יש להזין כותרת");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const newTodo = {
        userId,
        title: data.title,
        completed: false
      };

      const savedTodo = await createTodo(newTodo);
      onAdd(savedTodo);
    } catch {
      setError("שגיאה בהוספת המשימה");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AddItem
        fields={[
          { name: "title", placeholder: "הוסף משימה חדשה..." }
        ]}
        onSubmit={handleCreate}
      />

      {loading && <span>שומר...</span>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </>
  );
}
