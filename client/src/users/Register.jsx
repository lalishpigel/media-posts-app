import { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserContext } from "../UserContext";
import { isUsernameTaken } from "../api/usersApi.js";
import "../css/register.css"; // ייבוא הסטייל החדש

function Register() {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVerify, setPasswordVerify] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.id) {
      navigate('/home', { replace: true });
    }
  }, [user, navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("הסיסמה חייבת להכיל לפחות 6 תווים.");
      return;
    }

    if (password !== passwordVerify) {
      setError("הסיסמאות אינן תואמות.");
      return;
    }

    try {
      const taken = await isUsernameTaken(username);
      if (taken) {
        setError("שם משתמש זה כבר תפוס.");
        return;
      }

      setUser({ username, password });
      navigate("/complete-profile");
    } catch {
      setError("שגיאה בתקשורת עם השרת.");
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2 className="register-title">הרשמה</h2>
        <p className="register-subtitle">צור חשבון חדש בכמה צעדים פשוטים</p>
        
        <form className="register-form" onSubmit={handleRegister}>
          <input 
            className="register-input" 
            placeholder="שם משתמש" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
          />
          <input 
            className="register-input" 
            type="password" 
            placeholder="סיסמה" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
          <input 
            className="register-input" 
            type="password" 
            placeholder="אימות סיסמה" 
            value={passwordVerify} 
            onChange={(e) => setPasswordVerify(e.target.value)} 
            required 
          />
          <button className="register-button">המשך לשלב הבא</button>
        </form>
        
        <div className="register-footer">
          <span>כבר רשום?</span>
          <Link to="/login" className="login-link">כניסה</Link>
        </div>

        {error && <p className="error-msg">{error}</p>}
      </div>
    </div>
  );
}

export default Register;