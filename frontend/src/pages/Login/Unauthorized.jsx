import { useNavigate } from "react-router-dom";
import "../../styles/unauthorized.css";
import { FaShieldAlt, FaArrowLeft } from "react-icons/fa";

export default function Unauthorized() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    const utilizador = JSON.parse(localStorage.getItem("utilizador"));
    
    if (utilizador) {
      // Se for paciente (tipo 1), vai para agenda do paciente
      if (utilizador.id_tipo_utilizadores === 1) {
        navigate("/paciente/agenda");
      } 
      // Se for gestor/admin (tipo 2), vai para agenda do backoffice
      else if (utilizador.id_tipo_utilizadores === 2) {
        navigate("/Backoffice/agenda");
      } else {
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="unauthorized-page">
      <div className="unauthorized-content">
        <div className="unauthorized-icon">
          <FaShieldAlt />
        </div>
        <h1 className="unauthorized-title">Acesso Negado</h1>
        <p className="unauthorized-text">
          Não tem permissão para aceder a este conteúdo.
        </p>
        <p className="unauthorized-subtext">
          Esta página está restrita e requer permissões adequadas.
        </p>
        <button className="btn-voltar-unauthorized" onClick={handleGoBack}>
          <FaArrowLeft /> Voltar à página inicial
        </button>
      </div>
    </div>
  );
}
