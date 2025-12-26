import "../styles/layout.css";
import { FaCalendarAlt, FaUsers, FaShieldAlt, FaBell } from "react-icons/fa";
import { FaArrowRightToBracket } from "react-icons/fa6";
import { useState } from "react";
import { FaUserDoctor } from "react-icons/fa6";

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState("agenda");

  return (
    <aside className="sidebar">
      <div className="logo">
        <img src="/logodourado.png" alt="Clinimolelos logo" className="logo-icon" />

      </div>

      <nav className="menu">
        <a
          className={activeItem === "agenda" ? "active" : ""}
          onClick={() => setActiveItem("agenda")}
        >
          <FaCalendarAlt />
          <span>Agenda</span>
        </a>

        <a
          className={activeItem === "medicos" ? "active" : ""}
          onClick={() => setActiveItem("medicos")}
        >
          <FaUserDoctor />
          <span>Médicos</span>
        </a>

        <a
          className={activeItem === "pacientes" ? "active" : ""}
          onClick={() => setActiveItem("pacientes")}
        >
          <FaUsers />
          <span>Pacientes</span>
        </a>


        <a
          className={activeItem === "rgpd" ? "active" : ""}
          onClick={() => setActiveItem("rgpd")}
        >
          <FaShieldAlt />
          <span>Consentimentos (RGPD)</span>
        </a>

        
      </nav>


      <div className="sidebar-bottom">
        <a className="textosidebar"><FaBell /> Notificações</a>

        <button className="logout"><FaArrowRightToBracket style={{ marginRight: "7px" }} /> Terminar Sessão</button>
      </div>
    </aside>
  );
}
