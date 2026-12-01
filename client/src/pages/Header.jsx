import { useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { UserContext } from "../UserContext";
import Info from "../users/Info.jsx";
import '../css/header.css';

export default function Header() {
  const { user, logout } = useContext(UserContext);
  const [showInfo, setShowInfo] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("בטוח שברצונך להתנתק?")) {
      logout();
      navigate("/login");
    }
  };

  return (
    <>
      <header className="main-header">
        <div className="user-section">
          <h2 className="user-welcome">
            שלום, <span>{user?.name || user?.username}</span>
          </h2>
        </div>

        <nav className="nav-menu">
          <button className="nav-link-btn" onClick={() => setShowInfo(true)}> מידע </button>
          <NavLink className="nav-link" to="/home">בית</NavLink>

          <NavLink className="nav-link" to="/home/todos">משימות</NavLink>
          <NavLink className="nav-link" to="/home/posts">פוסטים</NavLink>
          <NavLink className="nav-link" to="/home/albums">אלבומים</NavLink>

          <button className="nav-link-btn logout-trigger" onClick={handleLogout}>
            התנתקות
          </button>
        </nav>
      </header>

      <Info isOpen={showInfo} onClose={() => setShowInfo(false)} />
    </>
  );
}
