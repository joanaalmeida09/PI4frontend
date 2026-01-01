Login;
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "./AuthService";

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
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.titulo}>Login</h2>

        {erro && <p style={styles.erro}>{erro}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Palavra-passe"
          value={palavra_passe}
          onChange={(e) => setPalavra_passe(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "A entrar..." : "Entrar"}
        </button>

        <button
          type="button"
          style={styles.link}
          onClick={() => navigate("/forgot-password")}
        >
          Esqueceu-se da palavra-passe?
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
  },
  form: {
    width: "320px",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    backgroundColor: "#fff",
    borderRadius: "6px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  titulo: {
    textAlign: "center",
  },
  erro: {
    color: "red",
    fontSize: "14px",
    textAlign: "center",
  },
  link: {
    background: "none",
    border: "none",
    color: "#0077cc",
    cursor: "pointer",
    padding: 0,
    fontSize: "14px",
    textAlign: "center",
  },
};
