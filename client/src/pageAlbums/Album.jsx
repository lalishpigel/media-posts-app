import { Link } from "react-router-dom";

import '../css/album.css'

export default function Album({ album }) {

  return (
    <Link
      to={`/home/albums/${album.id}`}
      className="album-card"
    >
      <div className="album-header">
        <span className="album-id">אלבום #{album.id}</span>
      </div>

      <div className="album-body">
        <h4 className="album-title">{album.title}</h4>
        <span className="album-hint">לצפייה באלבום ←</span>
      </div>
    </Link>
  );
}
