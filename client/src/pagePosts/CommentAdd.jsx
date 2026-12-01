import { useState } from "react";
import { createComment } from "../api/commentsApi";
import AddItem from "../components/AddItem";
import "../css/posts.css";

export default function CommentAdd({ postId, onAdd }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (formData) => {
    if (!formData.body.trim()) return;
    setLoading(true);
    setError("");
    try {
      const newComment = await createComment({
        postId: postId,
        body: formData.body
      });
      onAdd(newComment); 
    } catch {
      setError("שגיאה בהוספת תגובה");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: "15px" }}>
      <AddItem
        fields={[{ name: "body", placeholder: "כתוב תגובה...", type: "textarea" }]}
        onSubmit={handleCreate}
      />
      {loading && <p>שומר...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
