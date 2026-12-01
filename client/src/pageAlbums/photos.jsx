import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { UserContext } from "../UserContext";
import Photo from "./Photo";
import PhotoAdd from "./PhotoAdd";
import { getPhotosByAlbumId } from "../api/photosApi";
import { getAlbumById } from "../api/albumsApi";
import '../css/photos.css';

const LIMIT = 6;

export default function Photos() {
  const { albumId } = useParams();
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [album, setAlbum] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ok | forbidden | error
  const [photos, setPhotos] = useState([]);
  const [offset, setOffset] = useState(0); // כמה תמונות נטענו מהשרת עד עכשיו
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // טעינת האלבום (כולל בדיקת בעלות) והעמוד הראשון של התמונות
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false; // מונע תשובה ישנה מלדרוס אלבום חדש יותר

    setStatus("loading");
    setPhotos([]);
    setOffset(0);
    setHasMore(true);
    setError("");

    (async () => {
      try {
        const albumData = await getAlbumById(albumId);
        if (cancelled) return;

        if (String(albumData.userId) !== String(user.id)) {
          setStatus("forbidden");
          return;
        }

        const firstPage = await getPhotosByAlbumId(albumId, 0, LIMIT);
        if (cancelled) return;

        setAlbum(albumData);
        setPhotos(firstPage);
        setOffset(firstPage.length);
        setHasMore(firstPage.length === LIMIT);
        setStatus("ok");
      } catch (err) {
        if (!cancelled) setStatus(err.status === 403 ? "forbidden" : "error");
      }
    })();

    return () => { cancelled = true; };
  }, [albumId, user?.id]);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    setError("");
    try {
      const next = await getPhotosByAlbumId(albumId, offset, LIMIT);
      // תמונה שנוספה עכשיו כבר מוצגת למעלה, אז מסננים כפילויות לפי id
      setPhotos(prev => {
        const ids = new Set(prev.map(p => p.id));
        return [...prev, ...next.filter(p => !ids.has(p.id))];
      });
      setOffset(offset + next.length);
      setHasMore(next.length === LIMIT);
    } catch {
      setError("שגיאה בטעינת תמונות נוספות");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleDelete = (photoId) => {
    setPhotos(prev => prev.filter(p => p.id !== photoId));
    // מחיקה מזיזה את הרשימה בשרת, אז גם ה-offset זז
    setOffset(prev => Math.max(0, prev - 1));
  };

  const backButton = (
    <button className="nav-button home-link-btn" onClick={() => navigate("/home/albums")}>
      חזרה לאלבומים
    </button>
  );

  if (status === "loading") return <p>טוען...</p>;

  if (status === "forbidden" || status === "error") {
    return (
      <div className="posts-page-container">
        <p>
          {status === "forbidden"
            ? "אין לך הרשאה לצפות באלבום הזה."
            : "לא ניתן לטעון את האלבום."}
        </p>
        {backButton}
      </div>
    );
  }

  return (
    <div className="posts-page-container">
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h2>תמונות באלבום: {album.title}</h2>
        {backButton}
      </div>

      <PhotoAdd albumId={albumId} onAdd={(newPhoto) => setPhotos(prev => [newPhoto, ...prev])} />
      <div className="photos-grid">
        {photos.map(photo => (
          <Photo key={photo.id} photo={photo} onDelete={handleDelete} />
        ))}
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {hasMore && !loadingMore && (
        <button className="btn-load-more" onClick={handleLoadMore}>
          טען עוד תמונות
        </button>
      )}
      {loadingMore && <p>טוען...</p>}
    </div>
  );
}
