import { useState } from "react";
import AddItem from "../components/AddItem";
import { createAlbum } from "../api/albumsApi";

export default function AddAlbum({ userId, onAdd }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (formData) => {
    if (!formData.title.trim()) return;
    setLoading(true);
    setError("");
    try {
      const newAlbum = await createAlbum({ userId, title: formData.title });
      onAdd(newAlbum);
    } catch {
      setError("שגיאה ביצירת אלבום");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <AddItem
        fields={[{ name: "title", placeholder: "הוסף אלבום חדש..." }]}
        onSubmit={handleCreate}
      />
      {loading && <p>שומר...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
