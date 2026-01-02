import { useState } from "react";
import axios from "axios";
import "../../styles/alterarPassword.css";

export default function AlterarPassword() {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const handleSubmit = async () => {
    setErro("");
    setSucesso("");

    if (!atual || !nova || !confirmacao) {
      setErro("Todos os campos são obrigatórios.");
      return;
    }

    if (nova !== confirmacao) {
      setErro("A nova palavra-passe e a confirmação não coincidem.");
      return;
    }

    if (nova.length < 2) {
      setErro("A nova palavra-passe deve ter pelo menos 8 caracteres.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:3000/auth/change-password",
        {
          palavra_passe_atual: atual,
          nova_palavra_passe: nova,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSucesso(response.data.message);

      // limpar campos
      setAtual("");
      setNova("");
      setConfirmacao("");
    } catch (err) {
      setErro(err.response?.data?.message || "Erro ao alterar palavra-passe.");
    }
  };

  return (
    <div className="password-page">
      <div className="password-card">
        <div className="password-header">
          <h1>Alterar Palavra-passe</h1>

          <button type="button" className="btn-guardar" onClick={handleSubmit}>
            Guardar
          </button>
        </div>
        {sucesso && (
          <div
            style={{
              backgroundColor: "#e6f4ea",
              color: "#2e7d32",
              padding: "10px 15px",
              borderRadius: "6px",
              marginBottom: "20px",
            }}
          >
            {sucesso}
          </div>
        )}

        {erro && (
          <div
            style={{
              backgroundColor: "#fdecea",
              color: "#c62828",
              padding: "10px 15px",
              borderRadius: "6px",
              marginBottom: "20px",
            }}
          >
            {erro}
          </div>
        )}
        <form className="password-form">
          <div className="form-group">
            <label>Palavra-passe atual *</label>
            <input
              type="password"
              value={atual}
              onChange={(e) => setAtual(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Nova palavra-passe *</label>
            <input
              type="password"
              value={nova}
              onChange={(e) => setNova(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Confirmação da palavra-passe *</label>
            <input
              type="password"
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
            />
          </div>

          {erro && <p style={{ color: "red" }}>{erro}</p>}
          {sucesso && <p style={{ color: "green" }}>{sucesso}</p>}
        </form>
      </div>
    </div>
  );
}
