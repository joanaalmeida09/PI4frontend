import "../styles/layout.css";
import { FaUser, FaChevronDown } from "react-icons/fa";
import { useEffect, useState, useRef } from "react";
import { AiFillPlusCircle } from "react-icons/ai";


export default function Topbar() {


  const [nome, setNome] = useState("");
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  return (
    <header className="topbar">
      <div className="logo">
        <img src="/logodourado.png" alt="Clinimolelos logo" className="logo-icon" />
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
            <div className="dropdown-header">Dependentes  <div className="containers-botao"> <AiFillPlusCircle className="botao-dependentes"/> </div> </div>


            <div className="dropdown-item">
              <div className="avatar">SC</div>
              <span>Bernardo Silva</span>
            </div>

            <div className="dropdown-item">
              <div className="avatar">SC</div>
              <span>Ana Silva</span>
            </div>

          </div>
        )}
      </div>
    </header>
  );
}
