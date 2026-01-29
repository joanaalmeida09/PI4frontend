import "../styles/layout.css";
import { FaCalendarAlt, FaUsers, FaShieldAlt, FaBell } from "react-icons/fa";
import { FaArrowRightToBracket } from "react-icons/fa6";
import { useState, useEffect } from "react";
import { FaUserDoctor } from "react-icons/fa6";
import { Link, useLocation } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import AuthService from "../pages/Login/AuthService";
import { api } from "../services/api";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);

  useEffect(() => {
    const fetchNotificacoes = async () => {
      try {
        const token = AuthService.getToken();
        if (!token) return;

        const response = await api.get('/notificacoes/gestor', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const naoLidas = response.data.notificacoes?.filter(n => !n.lida).length || 0;
        setNotificacoesNaoLidas(naoLidas);
      } catch (error) {
        console.error('Erro ao buscar notificações:', error);
      }
    };

    fetchNotificacoes();
    const interval = setInterval(fetchNotificacoes, 5000); // Atualizar a cada 5 segundos
    return () => clearInterval(interval);
  }, [location.pathname]); // Atualizar quando mudar de página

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
          {notificacoesNaoLidas > 0 && (
            <span className="notification-badge">{notificacoesNaoLidas}</span>
          )}
        </Link>
      

      <button className="logout" onClick={handleLogout} ><FaArrowRightToBracket /> Terminar Sessão</button>
    </div>
    </aside >
  );
}
