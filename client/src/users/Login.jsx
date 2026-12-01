import { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserContext } from "../UserContext";
import { loginUser } from "../api/usersApi";
import "../css/login.css"; // ייבוא הקובץ החדש

function Login() {
  const { user, login } = useContext(UserContext);
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      navigate('/home', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginUser(username, password);

      if (!result) {
        setError("פרטי הכניסה אינם תקינים.");
        return;
      }

      login(result.user, result.token);
      navigate('/home');
    } catch {
      setError("שגיאה בשרת, נסו שוב מאוחר יותר.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">כניסה</h2>
        <p className="login-subtitle">שמחים לראות אותך שוב</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <input
            className="login-input"
            placeholder="שם משתמש"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            className="login-input"
            type="password"
            placeholder="סיסמה"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="login-button" disabled={loading}>
            {loading ? "מעבד..." : "התחברות"}
          </button>
        </form>

        <div className="login-footer">
          <span>אין לך חשבון?</span>
          <Link to="/register" className="register-link">הצטרפות</Link>
        </div>

        {error && <p className="error-msg">{error}</p>}
      </div>
    </div>
  );
}

export default Login;