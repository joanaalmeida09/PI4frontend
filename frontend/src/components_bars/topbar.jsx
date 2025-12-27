import "../styles/layout.css";
import { FaUser, } from "react-icons/fa";


export default function Topbar() {
  return (
    <header className="topbar">
      <div className="logo">
        <img src="/logodourado.png" alt="Clinimolelos logo" className="logo-icon" />
      </div>

      <div className="user">
        <span className="nome">
          <FaUser style={{ marginRight: "8px" }} />
          Dr. Diogo Calçada
        </span>
      </div>
    </header>
  );
}
