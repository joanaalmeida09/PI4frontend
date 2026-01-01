import "../styles/layout.css";
import { FaUser } from "react-icons/fa";
import { useEffect, useState } from "react";

export default function Topbar() {
  const [nome, setNome] = useState("");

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

  return (
    <header className="topbar">
      <div className="logo">
        <img
          src="/logodourado.png"
          alt="Clinimolelos logo"
          className="logo-icon"
        />
      </div>

      <div className="user">
        <span className="nome">
          <FaUser style={{ marginRight: "8px" }} />
          {nome || "Utilizador"}
        </span>
      </div>
    </header>
  );
}
