import "../styles/layout.css";
import { FaUser, FaChevronDown } from "react-icons/fa";
import { useEffect, useState, useRef } from "react";
import { api } from "../services/api";


export default function Topbar() {

  const [nome, setNome] = useState("");
  const [open, setOpen] = useState(false);
  const [dependentes, setDependentes] = useState([]);
  const [loadingDependentes, setLoadingDependentes] = useState(false);
  const [idPerfis, setIdPerfis] = useState(null);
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

      // Buscar id_perfis para carregar dependentes
      if (dados.id_perfis) {
        setIdPerfis(dados.id_perfis);
      }
    }
  }, []);

  // Buscar dependentes quando o dropdown abre
  useEffect(() => {
    if (open && idPerfis && dependentes.length === 0 && !loadingDependentes) {
      fetchDependentes();
    }
  }, [open, idPerfis]);

  const fetchDependentes = async () => {
    if (!idPerfis) return;
    
    setLoadingDependentes(true);
    try {
      const response = await api.get(`/dependentes/${idPerfis}`);
      setDependentes(response.data.dependentes || []);
    } catch (error) {
      console.error("Erro ao buscar dependentes:", error);
      setDependentes([]);
    } finally {
      setLoadingDependentes(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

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
            <div className="dropdown-header">Dependentes</div>

            {loadingDependentes ? (
              <div className="dropdown-item" style={{ justifyContent: 'center', color: '#999' }}>
                A carregar...
              </div>
            ) : dependentes.length === 0 ? (
              <div className="dropdown-item" style={{ justifyContent: 'center', color: '#999' }}>
                Não tem dependentes associados
              </div>
            ) : (
              dependentes.map((dep) => (
                <div 
                  key={dep.id_perfis} 
                  className="dropdown-item"
                >
                  <div className="avatar">{getInitials(dep.nome)}</div>
                  <span>{dep.nome}</span>
                </div>
              ))
            )}

          </div>
        )}
      </div>
    </header>
  );
}
