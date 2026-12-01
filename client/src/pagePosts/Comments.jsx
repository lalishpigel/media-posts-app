// Comments.jsx
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../UserContext";
import { getCommentsByPostId } from "../api/commentsApi";
import Comment from "./Comment";
import CommentAdd from "./CommentAdd";

export default function Comments({ postId }) {
  const { user } = useContext(UserContext);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    const fetchComments = async () => {
      try {
        setLoading(true);
        const postComments = await getCommentsByPostId(postId);
        setComments(postComments);
      } catch {
        setError("שגיאה בטעינת התגובות");
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [postId, user?.id]);

  return (
    <div style={{ marginTop: "15px" }}>
      {/* הוספת תגובה חדשה */}
      <CommentAdd postId={postId} onAdd={(newComment) => setComments(prev => [...prev, newComment])} />

      {loading && <p>טוען תגובות...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {comments.length === 0 ? (
        <p>אין תגובות</p>
      ) : (
        comments.map(comment => <Comment key={comment.id} comment={comment} />)
      )}
    </div>
  );
}
