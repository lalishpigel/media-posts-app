import { useContext, useEffect, useState } from "react";
import { UserContext } from "../UserContext";
import Album from './Album';
import AddAlbum from './AddAlbum';
import Search from '../components/Search';
import { getAlbumsByUserId } from '../api/albumsApi';
import '../css/albums.css';

export default function Albums() {
  const { user } = useContext(UserContext);
  const [albums, setAlbums] = useState([]);
  const [viewAlbums, setViewAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    const fetchAlbums = async () => {
      try {
        setLoading(true);
        const userAlbums = await getAlbumsByUserId(user.id);
        setAlbums(userAlbums);
        setViewAlbums(userAlbums);
      } catch {
        setError("שגיאה בטעינת אלבומים");
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, [user?.id]);

  if (!user) return null;
  if (loading) return <p>טוען אלבומים...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="albums-page" style={{display: 'flex', direction: 'rtl', gap: '20px', height: '80vh'}}>
      
      {/* --- צד ימין: חיפוש והוספה --- */}
      <div className="albums-sidebar" style={{width: '250px', flexShrink: 0}}>
        <h2>ניהול אלבומים</h2>
        <Search 
          data={albums} 
          fields={[{ value: "id", label: "ID" }, { value: "title", label: "כותרת" }]} 
          onResult={setViewAlbums} 
        />
        <AddAlbum onAdd={(newAlbum) => setAlbums(prev => [newAlbum, ...prev])} userId={user.id} />
      </div>

      {/* --- צד שמאל: רשימת אלבומים עם גלילה פנימית --- */}
      <div className="albums-grid-container">
        {viewAlbums.length === 0 ? (
          <p>לא נמצאו אלבומים.</p>
        ) : (
          <div className="albums-grid">
            {viewAlbums.map(album => (
              <Album key={album.id} album={album} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
