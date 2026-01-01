import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "./AuthService";
import "../../styles/login.css";

// importa a imagem do assets
import Logo from "../../assets/LogoCliniMolelosBranco.png";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [palavra_passe, setPalavra_passe] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      const resposta = await AuthService.login(email, palavra_passe);

      if (resposta) {
        // Guarda token e dados do utilizador
        localStorage.setItem("token", resposta.token);
        localStorage.setItem("utilizador", JSON.stringify(resposta));

        // Redireciona conforme role
        if (resposta.id_tipo_utilizadores === 1) {
          navigate("/paciente/termos"); //se for paciente
        } else {
          navigate("/backoffice/pacientes"); //se for gestor
        }
      } else {
        setErro("Email ou palavra-passe inválidos.");
      }
    } catch (error) {
      console.error("Erro no login:", error);
      setErro(
        error.response?.data?.message ||
          "Erro ao efetuar login. Tente novamente mais tarde."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Lado esquerdo com gradiente */}
      <div className="login-left">
        <img src={Logo} alt="Logo" className="login-left-img" />
      </div>

      {/* Lado direito com formulário */}
      <div className="login-right">
        <div className="login-header">
          <h1>Iniciar Sessão</h1>
          <p>Insira o seu email e palavra-passe para aceder à sua conta.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <label>Email</label>
          <input
            type="email"
            placeholder="Insira o seu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Palavra-passe</label>
          <input
            type="password"
            placeholder="Insira a sua palavra-passe"
            value={palavra_passe}
            onChange={(e) => setPalavra_passe(e.target.value)}
            required
          />

          {erro && <p className="login-error">{erro}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "A entrar..." : "Entrar"}
          </button>

          <button
            type="button"
            className="login-link"
            onClick={() => navigate("/forgot-password")}
          >
            Esqueceu-se da palavra-passe?
          </button>
        </form>
      </div>
    </div>
  );
}