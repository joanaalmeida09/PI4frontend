RecuperarPasse
import { useNavigate } from "react-router-dom";
import AuthService from "./AuthService";

export default function RecuperarPasse() {
  const navigate = useNavigate();

  const VoltarAnterior = () => {
    navigate(-1);           // volta à página anterior
  };

  return (
    <div>
      <h1 style={{ color: "black" }}>Recuperar Passe</h1>
      <button
        onClick={VoltarAnterior}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          backgroundColor: "#0077cc",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        Voltar ao Início
      </button>
    </div>
  );
}
