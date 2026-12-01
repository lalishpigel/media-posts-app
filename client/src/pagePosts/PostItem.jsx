import { useState, useContext } from "react";
import { UserContext } from "../UserContext";
import { updatePost, removePost } from "../api/postsApi";
import Comments from "./Comments";
import "../css/posts.css";


export default function PostItem({ post, onUpdate, onDelete }) {
  const { user } = useContext(UserContext);
  const [showDetails, setShowDetails] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);

const handleSave = async () => {
  try {
    await updatePost(post.id, { title, body });
    onUpdate(post.id, { title, body });
    setIsEditing(false);
  } catch (error) {
    console.error("שגיאה בעדכון הפוסט:", error);
    alert("שגיאה בעדכון הפוסט");
  }
};

const handleCancel = () => {
  setTitle(post.title);
  setBody(post.body);
  setIsEditing(false);
};

const handleDelete = async () => {
  try {
    await removePost(post.id);
    onDelete(post.id);
  } catch (error) {
    console.error("שגיאה במחיקת הפוסט:", error);
    alert("שגיאה במחיקת הפוסט");
  }
};


  return (
    <div className={`post-card ${showDetails ? "selected" : ""}`}>
      <div className="post-header">
        {isEditing ? (
          <input className="add-item-input" value={title} onChange={e => setTitle(e.target.value)} />
        ) : (
          <h3 className="post-title" onClick={() => setShowDetails(prev => !prev)}>
            {title} <span className="post-id-badge">#{post.id}</span>
          </h3>
        )}
      </div>

      {showDetails && (
        <>
          {isEditing ? (
            <textarea className="add-item-textarea" value={body} onChange={e => setBody(e.target.value)} />
          ) : (
            <p className="post-body">{body}</p>
          )}

          <div className="post-footer">
            {post.userId == user.id && (
              !isEditing ? (
                <>
                  <button className="btn-edit" onClick={() => setIsEditing(true)}>ערוך</button>
                  <button className="btn-delete" onClick={handleDelete}>מחק</button>
                </>
              ) : (
                <>
                  <button className="btn-save" onClick={handleSave}>שמור</button>
                  <button className="btn-text" onClick={handleCancel}>ביטול</button>
                </>
              )
            )}
            <button className="btn-comments-toggle" onClick={() => setShowComments(prev => !prev)}>
              {showComments ? "הסתר תגובות" : "תגובות 💬"}
            </button>
          </div>

          {showComments && <Comments postId={post.id} />}
        </>
      )}
    </div>
  );
}
