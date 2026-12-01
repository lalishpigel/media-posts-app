import { useState, useContext } from "react";
import { UserContext } from "../UserContext";
import { updateComment, removeComment } from "../api/commentsApi";
import "../css/comment.css";

export default function Comment({ comment }) {
  const { user } = useContext(UserContext);
  const [isDeleted, setIsDeleted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [body, setBody] = useState(comment.body);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isDeleted) return null;


  const handleSave = async () => {
    if (!body.trim()) return;
    setLoading(true);
    setError("");
    try {
      await updateComment(comment.id, { body });
      setIsEditing(false);
    } catch {
      setError("שגיאה בעדכון תגובה");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    setError("");
    try {
      await removeComment(comment.id);
      setIsDeleted(true);
    } catch {
      setError("שגיאה במחיקת תגובה");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comment-item" style={{ opacity: loading ? 0.6 : 1 }}>
      <div className="comment-header">
        <span className="comment-author">{comment.name}</span>
        <span className="comment-email">{comment.email}</span>
      </div>

      {isEditing ? (
        <textarea
          className="add-item-textarea"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      ) : (
        <p className="comment-body">{body}</p>
      )}

      {error && <p className="comment-error">{error}</p>}

      {comment.userId != null && String(comment.userId) === String(user.id) && (
        <div className="comment-actions">
          {!isEditing ? (
            <>
              <button
                className="btn-comment"
                onClick={() => setIsEditing(true)}
                title="ערוך תגובה"
              >
                ערוך
              </button>
              <button
                className="btn-comment"
                onClick={handleDelete}
                title="מחק תגובה"
              >
                מחק
              </button>
            </>
          ) : (
            <>
              <button className="btn-comment" onClick={handleSave} title="שמור">
                שמור
              </button>
              <button
                className="btn-comment"
                onClick={() => {
                  setIsEditing(false);
                  setBody(comment.body);
                }}
                title="ביטול"
              >
                ביטול
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
