import { useState, useEffect, useContext } from "react";
import { UserContext } from "../UserContext";
import { getUserDetails } from "../api/usersApi";
import '../css/info.css';

export default function Info({ isOpen, onClose }) {
  const { user } = useContext(UserContext);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !user?.id) return;

    const fetchUser = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getUserDetails(user.id);
        setUserData(data);
      } catch (err) {
        console.error(err);
        setError("שגיאה בשליפת פרטי המשתמש");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
<>
  {/* overlay חצי-שקוף - הוספתי טשטוש מעודן כמו ב-Header */}
  <div
    onClick={onClose}
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      background: "rgba(255, 255, 255, 0.7)", // רקע בהיר ומודרני
      backdropFilter: "blur(4px)",
      zIndex: 999,
    }}
  />

  <div
    className="modal-card-container"
    style={{
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      background: "#fff",
      padding: "30px", // פדינג נעים
      width: "400px",
      zIndex: 1000,
      borderRadius: "12px",
    }}
  >
    <button onClick={onClose} style={{ float: "left", cursor: "pointer", background: "transparent", border: "none" }}>
      ✕
    </button>

    {loading && <div className="loading-text">טוען פרטי משתמש...</div>}
    {error && <div style={{ color: "red" }}>{error}</div>}

    {userData && (
      <>
        <h3>פרטי משתמש</h3>
        <p><strong>שם:</strong> {userData.name}</p>
        <p><strong>שם משתמש:</strong> {userData.username}</p>
        <p><strong>אימייל:</strong> {userData.email}</p>
        <p><strong>טלפון:</strong> {userData.phone}</p>

        <h4>כתובת</h4>
        <p><strong>רחוב:</strong> {userData.address.street}, {userData.address.suite}</p>
        <p><strong>עיר:</strong> {userData.address.city} - {userData.address.zipcode}</p>

        <h4>חברה</h4>
        <p><strong>שם:</strong> {userData.company.name}</p>
        <p><strong>מסר:</strong> {userData.company.catchPhrase}</p>
        <p><strong>BS:</strong> {userData.company.bs}</p>
      </>
    )}
  </div>
</>


  );
}