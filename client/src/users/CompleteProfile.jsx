import { useState, useContext } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { UserContext } from "../UserContext";
import { createUser } from "../api/usersApi.js";
import "../css/users.css"; // ייבוא קובץ ה-CSS

function CompleteProfile() {
  const { user, login } = useContext(UserContext);
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [street, setStreet] = useState(user?.street || "");
  const [suite, setSuite] = useState(user?.suite || "");
  const [city, setCity] = useState(user?.city || "");
  const [zipcode, setZipcode] = useState(user?.zipcode || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [catchPhrase, setCatchPhrase] = useState(user?.catchPhrase || "");
  const [bs, setBs] = useState(user?.bs || "");

  const [error, setError] = useState("");

  // משתמש מחובר לא צריך להשלים פרופיל; ומי שלא עבר הרשמה חוזר לשם
  if (user?.id) return <Navigate to="/home" replace />;
  if (!user?.username || !user?.password) return <Navigate to="/register" replace />;

  const handleComplete = async (e) => {
    e.preventDefault();
    setError("");

    // בדיקה שכל השדות מלאים
    const requiredFields = [name, email, phone, street, city, zipcode, companyName, catchPhrase, bs];
    if (requiredFields.some(field => !field?.toString().trim())) {
      setError("חובה למלא את כל השדות כדי להמשיך");
      return;
    }

    try {
      // השרת שומר hash של הסיסמה, ומחזיר { token, user }
      const { token, user: newUser } = await createUser({
        username: user.username,
        password: user.password,
        name,
        email,
        phone,
        address: { street, suite, city, zipcode, geo: { lat: "", lng: "" } },
        company: { name: companyName, catchPhrase, bs }
      });

      login(newUser, token);
      navigate('/home');
    } catch (err) {
      if (err.status === 409) setError("שם המשתמש כבר תפוס, חזור אחורה ובחר שם אחר");
      else if (err.status === 400) setError(`פרטים לא תקינים: ${err.message}`);
      else setError("שגיאה בשמירת הפרטים, נסה שוב מאוחר יותר");
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2 className="profile-title">השלמת פרופיל</h2>
        <p className="profile-subtitle">מלא את כל הפרטים כדי להמשיך</p>

        <form onSubmit={handleComplete}>
          <h4 className="section-title">פרטים אישיים</h4>
          <div className="form-grid">
            <input className="input-field" placeholder="שם מלא" value={name} onChange={e => setName(e.target.value)} />
            <input className="input-field" type="email" placeholder="אימייל" value={email} onChange={e => setEmail(e.target.value)} />
            <input className="input-field" placeholder="טלפון" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>

          <h4 className="section-title">כתובת</h4>
          <div className="form-grid">
            <input className="input-field" placeholder="עיר" value={city} onChange={e => setCity(e.target.value)} />
            <input className="input-field" placeholder="רחוב" value={street} onChange={e => setStreet(e.target.value)} />
            <input className="input-field" placeholder="דירה" value={suite} onChange={e => setSuite(e.target.value)} />
            <input className="input-field" placeholder="מיקוד" value={zipcode} onChange={e => setZipcode(e.target.value)} />
          </div>

          <h4 className="section-title">חברה</h4>
          <div className="form-grid">
            <input className="input-field" placeholder="שם חברה" value={companyName} onChange={e => setCompanyName(e.target.value)} />
            <input className="input-field" placeholder="Catch Phrase" value={catchPhrase} onChange={e => setCatchPhrase(e.target.value)} />
            <input className="input-field" placeholder="BS" value={bs} onChange={e => setBs(e.target.value)} />
          </div>

          <button className="submit-button" type="submit">שמירה וסיום</button>

          {error && <div className="error-message">{error}</div>}

          <div className="login-link-container">
            <span>כבר יש לך חשבון?</span>
            <Link to="/login" className="login-link">התחבר כאן</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CompleteProfile;