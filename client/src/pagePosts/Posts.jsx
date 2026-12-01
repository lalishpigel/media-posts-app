import { useState, useEffect, useContext } from "react";
import { UserContext } from "../UserContext";
import { getPosts } from "../api/postsApi";
import PostItem from "./PostItem";
import PostAdd from "./PostAdd";
import Search from "../components/Search";
import "../css/posts.css";

export default function Posts() {
  const { user } = useContext(UserContext);
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        const data = await getPosts();
        setPosts(data);
        setFilteredPosts(data);
      } catch (err) {
        console.error("Failed to fetch posts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [user?.id]);

  const handleAdd = (newPost) => setPosts(prev => [newPost, ...prev]);
  const handleUpdate = (id, fields) =>
    setPosts(prev => prev.map(p => p.id === id ? { ...p, ...fields } : p));
  const handleDelete = (id) => setPosts(prev => prev.filter(p => p.id !== id));

  if (loading) return <div className="container">טוען פוסטים...</div>;

  return (
    <div className="container">
      <h2 className="page-title">פוסטים</h2>

      <Search
        data={posts}
        fields={[
          { value: "id", label: "ID" },
          { value: "title", label: "כותרת" }
        ]}
        onResult={setFilteredPosts}
      />

      <PostAdd userId={user.id} onAdd={handleAdd} />

      {filteredPosts.length === 0 ? (
        <p>אין פוסטים להצגה</p>
      ) : (
        filteredPosts.map(post => (
          <PostItem
            key={post.id}
            post={post}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ))
      )}
    </div>
  );
}
