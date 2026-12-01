import { useState } from "react";
import { createPost } from "../api/postsApi";
import AddItem from "../components/AddItem";
import "../css/posts.css";

export default function PostAdd({ userId, onAdd }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (formData) => {
    if (!formData.title.trim()) return;
    setLoading(true);
    setError("");
    try {
      const newPost = { userId, title: formData.title, body: formData.body || "" };
      const saved = await createPost(newPost);
      onAdd(saved);  
    } catch {
      setError("שגיאה בהוספת הפוסט");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <AddItem
        fields={[
          { name: "title", placeholder: "כותרת..." },
          { name: "body", placeholder: "תוכן הפוסט..." }
        ]}
        onSubmit={handleCreate}
      />
      {loading && <p>שומר...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
