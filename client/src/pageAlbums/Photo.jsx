import { useState } from "react";
import { updatePhoto, removePhoto } from "../api/photosApi";
import '../css/photo.css';

export default function Photo({ photo, onDelete }) {
  const [title, setTitle] = useState(photo.title);
  const [savedTitle, setSavedTitle] = useState(photo.title);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) return alert("כותרת לא יכולה להיות ריקה");
    try {
      await updatePhoto(photo.id, { title });
      setSavedTitle(title);
      setIsEditing(false);
    } catch {
      alert("לא ניתן לעדכן את הכותרת");
    }
  };

  const handleCancel = () => {
    setTitle(savedTitle);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    try {
      await removePhoto(photo.id);
      onDelete(photo.id);
    } catch {
      alert("לא ניתן למחוק את התמונה");
    }
  };

  return (
    <div className="photo-item">
      <img src={photo.url} alt={savedTitle} className="photo-img" />

      {/* overlay עם כפתורים */}
      <div className="photo-overlay">
        {isEditing ? (
          <input
            className="photo-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="הכנס כותרת"
          />
        ) : (
          <div className="photo-title-container">
            <p className="photo-title">{savedTitle}</p>
          </div>
        )}

        {/* כפתורים בתחתית overlay */}
        <div>
          {isEditing ? (
            <>
              <button className="btn-post btn-save" onClick={handleSave}>שמור</button>
              <button className="btn-post btn-edit" onClick={handleCancel}>ביטול</button>
            </>
          ) : (
            <>
              <button className="btn-post btn-edit" onClick={() => setIsEditing(true)}>ערוך</button>
              <button className="btn-post btn-delete" onClick={handleDelete}>מחק</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
