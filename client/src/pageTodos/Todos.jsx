import { useContext, useEffect, useState } from "react";
import { UserContext } from "../UserContext";
import { getTodosByUserId } from "../api/todosApi";
import TodoAdd from "./TodoAdd";
import Search from "../components/Search";
import TodoItem from "./TodoItem";
import '../css/todos.css';

export default function Todos() {
  const { user } = useContext(UserContext);
  const [todos, setTodos] = useState([]);
  const [filteredTodos, setFilteredTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    const fetchTodos = async () => {
      try {
        setLoading(true);
        setError("");
        const todosData = await getTodosByUserId(user.id);
        setTodos(todosData);
        setFilteredTodos(todosData);
      } catch {
        setError("שגיאה בטעינת המשימות");
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, [user?.id]);

  // ה-Search מחשב מחדש את filteredTodos בכל שינוי ב-todos, אז מספיק לעדכן אותו
  const handleAdd = (newTodo) => setTodos((prev) => [newTodo, ...prev]);

  const handleUpdate = (id, fields) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...fields } : t)));

  const handleDelete = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  if (loading) return <div className="container">טוען משימות...</div>;
  if (error) return <div className="container"><p style={{ color: "red" }}>{error}</p></div>;

  return (
    <div className="container">
      <h2 className="page-title">המשימות שלי</h2>

      <Search
        data={todos}
        fields={[
          { value: "id", label: "ID" },
          { value: "title", label: "כותרת" },
          { value: "completed", label: "ביצוע", isBool: true },
        ]}
        onResult={setFilteredTodos}
        sort={true}
      />

      <TodoAdd userId={user.id} onAdd={handleAdd} />

      {filteredTodos.length === 0 ? (
        <p>אין משימות להצגה</p>
      ) : (
        filteredTodos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ))
      )}
    </div>
  );
}
