import { useNavigate } from "react-router-dom";
import "../../styles/notfound.css";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="notfound-page">
      <p className="notfound-code">Erro 404</p>

      <h1> Página não encontrada :(</h1>
      <p className="notfound-message">Ops! Não conseguimos encontrar esta página, clique abaixo para regressar ao início.</p>
      <button onClick={() => navigate("/")}>Voltar à página inicial</button>
    </div>
  );
}
