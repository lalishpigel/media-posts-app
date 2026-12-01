import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import '../css/home.css';

export default function Home() {
  return (
    <div className="home-layout">
      <Header />
      <main className="main-content">
        <Outlet /> 
      </main>
    </div>
  );
}