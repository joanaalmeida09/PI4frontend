import "../styles/layout.css";
import {
  FaCalendarAlt,
  FaBell,
  FaCheck,
} from "react-icons/fa";
import { FaArrowRightToBracket } from "react-icons/fa6";
import { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LuBookHeart, LuNotebookPen } from "react-icons/lu";
import { CgNotes } from "react-icons/cg";
import { IoMdSettings } from "react-icons/io";
import { RiContractLine } from "react-icons/ri";
import { IoMdInformationCircleOutline } from "react-icons/io";
import AuthService from "../pages/Login/AuthService";
import { api } from "../services/api";

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState("agenda");
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const intervalRef = useRef(null);

  // Buscar notificações não lidas
  const fetchNotificacoes = async () => {
    try {
      const token = AuthService.getToken();
      if (!token) return;

      const res = await api.get("/notificacoes/paciente", {
        headers: { Authorization: `Bearer ${token}` }
      });

      const naoLidas = res.data.notificacoes.filter(n => !n.lida).length;
      setNotificacoesNaoLidas(naoLidas);
    } catch (error) {
      console.error("Erro ao buscar notificações:", error);
    }
  };

  // Atualizar notificações a cada 5 segundos
  useEffect(() => {
    fetchNotificacoes();
    intervalRef.current = setInterval(fetchNotificacoes, 5000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [location.pathname]);

  // Atualizar activeItem com base na URL atual
  useEffect(() => {
    if (location.pathname.includes("/paciente/notificacoes")) {
      setActiveItem("notificacoes");
    } else if (location.pathname.includes("/paciente/agenda")) {
      setActiveItem("agenda");
    } else if (location.pathname.includes("/paciente/consultas")) {
      setActiveItem("consultas");
    } else if (location.pathname.includes("/paciente/termos")) {
      setActiveItem("termos");
    } else if (location.pathname.includes("/paciente/alterar-password")) {
      setActiveItem("password");
    } else if (location.pathname.includes("/paciente/historicomedicogeral")) {
      setActiveItem("historicomedicogeral");
    } else if (location.pathname.includes("/paciente/examesclinicos")) {
      setActiveItem("examesclinicos");
    } else if (location.pathname.includes("/paciente/perfil")) {
      setActiveItem("perfil");
    } else if (location.pathname.includes("/paciente/declaracoes")) {
      setActiveItem("declaracoes");
    }
  }, [location.pathname]);

  const handleLogout = () => {
    AuthService.logout(); // remove token e utilizador do localStorage
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <nav className="menu">
        <Link
          to="/paciente/agenda"
          className={activeItem === "agenda" ? "active" : ""}
          onClick={() => setActiveItem("agenda")}
        >
          <FaCalendarAlt />
          <span>Agenda</span>
        </Link>

        <Link
          to="/paciente/perfil"
          className={activeItem === "perfil" ? "active" : ""}
          onClick={() => setActiveItem("perfil")}
        >
          <LuNotebookPen />
          <span>Perfil</span>
        </Link>

        <Link
          to="/paciente/declaracoes"
          className={activeItem === "declaracoes" ? "active" : ""}
          onClick={() => setActiveItem("declaracoes")}
        >
          <FaCheck />
          <span>Declarações</span>
        </Link>

        <Link
          to="/paciente/notificacoes"
          className={activeItem === "notificacoes" ? "active" : ""}
          onClick={() => setActiveItem("notificacoes")}
        >
          <FaBell />
          <span> Notificações </span>
          {notificacoesNaoLidas > 0 && (
            <span className="notification-badge">{notificacoesNaoLidas}</span>
          )}
        </Link>

        <Link
          to="/paciente/consultas"
          className={activeItem === "consultas" ? "active" : ""}
          onClick={() => setActiveItem("consultas")}
        >
          <IoMdInformationCircleOutline /> Sobre Consultas
        </Link>

        <Link
          to="/paciente/termos"
          className={activeItem === "termos" ? "active" : ""}
          onClick={() => setActiveItem("termos")}
        >
          <RiContractLine /> Termos e Condições
        </Link>
        <Link
          to="/paciente/alterar-password"
          className={activeItem === "password" ? "active" : ""}
          onClick={() => setActiveItem("password")}
        >
          <IoMdSettings /> Alterar Palavra-passe
        </Link>
      </nav>

      <div className="sidebar-bottom">

        <button className="logout" onClick={handleLogout}>
          <FaArrowRightToBracket /> Terminar Sessão
        </button>
      </div>
    </aside>
  );
}
