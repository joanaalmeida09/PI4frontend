import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "./AuthService";
import { api } from "../../services/api";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "../../styles/login.css";
import Logo from "../../assets/LogoCliniMolelosBranco.png";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [palavra_passe, setPalavra_passe] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Efeito para "acordar" o backend assim que chegar à página de login
  // Isso reduz o tempo de espera no botão "Entrar" devido ao cold start do Render
  useEffect(() => {
    api.get("/auth/login").catch(() => {
      // Ignora erro pois o endpoint pode não aceitar GET, 
      // o objetivo é apenas acordar o servidor.
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      const resposta = await AuthService.login(email, palavra_passe);

      if (resposta) {
        // Removido localStorage redundante pois o AuthService já o faz

        if (resposta.id_tipo_utilizadores === 1) {
          // Paciente - verificar se tem consentimento assinado
          if (resposta.consentimento_estado === "assinado") {
            // Consentimento já assinado, vai para agenda
            navigate("/paciente/agenda");
          } else {
            // Consentimento não assinado ou não existe, vai para termos
            navigate("/paciente/termos");
          }
        } else {
          // Gestor/admin vai para backoffice
          navigate("/Backoffice/agenda");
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
      {/* Botão de voltar fixo no canto superior esquerdo */}
      <button
        className="login-back"
        onClick={() => navigate("/")}
      >
        ⭠ Voltar à webpage
      </button>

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
          <label><strong>Email</strong></label>
          <input
            type="email"
            placeholder="Insira o seu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label><strong>Palavra-passe</strong></label>
          <div className="password-input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Insira a sua palavra-passe"
              value={palavra_passe}
              onChange={(e) => setPalavra_passe(e.target.value)}
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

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
