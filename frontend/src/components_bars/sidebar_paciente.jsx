import "../styles/layout.css";
import {
  FaCalendarAlt,
  FaBell,
  FaCheck,
} from "react-icons/fa";
import { FaArrowRightToBracket } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LuBookHeart, LuNotebookPen } from "react-icons/lu";
import { CgNotes } from "react-icons/cg";
import { IoMdSettings } from "react-icons/io";
import { RiContractLine } from "react-icons/ri";
import { IoMdInformationCircleOutline } from "react-icons/io";
import AuthService from "../pages/Login/AuthService";

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState("agenda");
  const location = useLocation();
  const navigate = useNavigate();

  // Atualizar activeItem com base na URL atual
  useEffect(() => {
    if (location.pathname.includes("/paciente/notificacoes")) {
      setActiveItem("notificacoes");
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
    } else if (location.pathname.includes("/paciente/planosdetratamento")) {
      setActiveItem("planosdetratamento");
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
        <a
          className={activeItem === "agenda" ? "active" : ""}
          onClick={() => setActiveItem("agenda")}
        >
          <FaCalendarAlt />
          <span>Agenda</span>
        </a>

        <a
          className={activeItem === "historicomedicogeral" ? "active" : ""}
          onClick={() => setActiveItem("historicomedicogeral")}
        >
          <LuBookHeart />
          <span>Histórico Médico Geral </span>
        </a>

        <a
          className={activeItem === "examesclinicos" ? "active" : ""}
          onClick={() => setActiveItem("examesclinicos")}
        >
          <CgNotes />
          <span>Exames Clínicos</span>
        </a>

        <a
          className={activeItem === "planosdetratamento" ? "active" : ""}
          onClick={() => setActiveItem("planosdetratamento")}
        >
          <LuNotebookPen />
          <span>Planos de Tratamento</span>
        </a>

        <a
          className={activeItem === "declaracoes" ? "active" : ""}
          onClick={() => setActiveItem("declaracoes")}
        >
          <FaCheck />
          <span>Declarações</span>
        </a>

        <Link
          to="/paciente/notificacoes"
          className={activeItem === "notificacoes" ? "active" : ""}
          onClick={() => setActiveItem("notificacoes")}
        >
          <FaBell />
          <span> Notificações </span>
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
