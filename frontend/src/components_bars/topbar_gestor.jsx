import "../styles/layout.css";
import { FaUser, FaChevronDown } from "react-icons/fa";
import { IoMdSettings } from "react-icons/io";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function Topbar() {
  const [nome, setNome] = useState("");
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // vai buscar o nome do utilizador logado
  useEffect(() => {
    const utilizador = localStorage.getItem("utilizador");

    if (utilizador) {
      const dados = JSON.parse(utilizador);

      if (dados.nome_completo) {
        setNome(dados.nome_completo);
      } else if (dados.nome && dados.apelido) {
        setNome(`${dados.nome} ${dados.apelido}`);
      } else if (dados.email) {
        setNome(dados.email);
      }
    }
  }, []);

  // fecha ao clicar fora
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAlterarPassword = () => {
    setOpen(false);
    navigate("/backoffice/alterar-password");
  };

  return (
    <header className="topbar">
      <div className="logo">
        <img
          src="/logodourado.png"
          alt="Clinimolelos logo"
          className="logo-icon"
        />
      </div>

      <div className="user" ref={dropdownRef}>
        <div className="user">
          <span className="nome">
            <FaUser style={{ marginRight: "8px" }} />
            {nome || "Utilizador"}
          </span>
        </div>

        <button className="user-button" onClick={() => setOpen(!open)}>
          <FaChevronDown style={{color: "#422C20"}} className={open ? "rotate" : ""} />
        </button>

        {open && (
          <div className="dropdown">
            <div className="dropdown-header">Definições</div>
            <div className="dropdown-item" onClick={handleAlterarPassword} style={{ cursor: 'pointer' }}>
              <IoMdSettings style={{ marginRight: "8px" }} />
              <span>Alterar Palavra-passe</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
