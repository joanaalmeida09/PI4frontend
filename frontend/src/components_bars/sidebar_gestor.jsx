import "../styles/layout.css";
import { FaCalendarAlt, FaUsers, FaShieldAlt, FaBell } from "react-icons/fa";
import { FaArrowRightToBracket } from "react-icons/fa6";
import { useState } from "react";
import { FaUserDoctor } from "react-icons/fa6";
import { Link, useLocation } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import AuthService from "../pages/Login/AuthService";

export default function Sidebar() {
  const location = useLocation();

  const navigate = useNavigate();

  const handleLogout = () => {
    AuthService.logout(); // remove token e utilizador do localStorage
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <nav className="menu">
        <Link to="/Backoffice/agenda" className={location.pathname.includes("/Backoffice/agenda") || location.pathname.includes("/backoffice/agenda") ? "active" : ""}>
          <FaCalendarAlt />
          <span>Agenda</span>
        </Link>

        <Link to="/Backoffice/criar-medico" className={location.pathname.includes("/Backoffice/criar-medico") ? "active" : ""}>
          <FaUserDoctor />
          <span>Médicos</span>
        </Link>

        <Link to="/backoffice/pacientes" className={location.pathname.includes("/backoffice/pacientes") ? "active" : ""}>
          <FaUsers />
          <span>Pacientes</span>
        </Link>


        <Link to="/backoffice/Consentimentos" className={location.pathname.includes("/backoffice/Consentimentos") ? "active" : ""}>
          <FaShieldAlt />
          <span>Consentimentos (RGPD)</span>
        </Link>


      </nav>


      <div className="sidebar-bottom">
        <Link
          to="/backoffice/notificacoes"
          className={`textosidebar ${location.pathname.includes("/backoffice/notificacoes") ? "active" : ""
            }`}
        >
          <FaBell />
          <span>Notificações</span>
        </Link>
      

      <button className="logout" onClick={handleLogout} ><FaArrowRightToBracket /> Terminar Sessão</button>
    </div>
    </aside >
  );
}
