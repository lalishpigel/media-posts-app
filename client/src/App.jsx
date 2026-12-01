import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./users/Login";
import Register from "./users/Register";
import CompleteProfile from "./users/CompleteProfile";
import Home from "./pages/Home";
import Todos from "./pageTodos/Todos";
import Posts from "./pagePosts/Posts";
import Albums from "./pageAlbums/Albums";
import Photos from "./pageAlbums/photos";
import { UserProvider } from "./UserContext";
import ProtectedRoute from "./components/ProtectedRoute"; // <-- ייבוא הקומפוננטה

function App() {
  return (
    <UserProvider>
      <Routes>

        {/* ברירת מחדל */}
        <Route path="/" element={<Navigate to="/home" replace/>} /> 

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />

        {/* Home + Nested routes מוגן */}
        <Route 
          path="/home" 
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        >
          <Route index element={<div>בחר תפריט למעלה</div>} />
          <Route path="todos" element={<Todos />} />
          <Route path="posts" element={<Posts />} />
          <Route path="albums" element={<Albums />} />
            <Route path="albums/:albumId" element={<Photos />} />

        </Route>

        {/* fallback */}
        <Route path="*" element={<Navigate to="/login" />} />

      </Routes>
    </UserProvider>
  );
}

export default App;
