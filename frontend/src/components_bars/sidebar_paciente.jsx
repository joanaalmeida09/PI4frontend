import "../styles/layout.css";
import { FaCalendarAlt, FaUsers, FaShieldAlt, FaBell, FaCheck, } from "react-icons/fa";
import { FaArrowRightToBracket } from "react-icons/fa6";
import { useState } from "react";
import { LuBookHeart, LuNotebookPen } from "react-icons/lu";
import { CgNotes } from "react-icons/cg";
import { IoMdSettings } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import AuthService from "../pages/Login/AuthService";


export default function Sidebar() {
  const [activeItem, setActiveItem] = useState("agenda");

  const navigate = useNavigate();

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


        <a
          className={activeItem === "notificacoes" ? "active" : ""}
          onClick={() => setActiveItem("notificacoes")}
        >
          <FaBell />
          <span> Notificações </span>
        </a>



      </nav>









      <div className="sidebar-bottom">
        <a className="textosidebar">
          <IoMdSettings /> Definições </a>

        <button className="logout" onClick={handleLogout}><FaArrowRightToBracket /> Terminar Sessão</button>
      </div>
    </aside>
  );
}
