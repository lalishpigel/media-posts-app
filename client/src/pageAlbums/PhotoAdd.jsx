import { useState } from "react";
import { createPhoto } from "../api/photosApi";
import AddItem from "../components/AddItem";

export default function PhotoAdd({ albumId, onAdd }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (formData) => {
    if (!formData.title.trim() || !formData.url.trim()) return;
    setLoading(true);
    setError("");
    try {
      const newPhoto = await createPhoto({
        albumId,
        title: formData.title,
        url: formData.url,
        thumbnailUrl: formData.url
      });
      onAdd(newPhoto);
    } catch {
      setError("שגיאה בהוספת תמונה");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <AddItem
        fields={[
          { name: "title", placeholder: "כותרת לתמונה" },
          { name: "url", placeholder: "קישור לתמונה (URL)" }
        ]}
        onSubmit={handleCreate}
      />
      {loading && <p>שומר...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
