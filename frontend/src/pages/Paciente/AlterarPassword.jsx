import { useState } from "react";
import { api } from "../../services/api";
import "../../styles/alterarPassword.css";

export default function AlterarPassword() {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [showAtual, setShowAtual] = useState(false);
  const [showNova, setShowNova] = useState(false);
  const [showConfirmacao, setShowConfirmacao] = useState(false);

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

    try {
      const response = await api.post("/auth/change-password", {
        palavra_passe_atual: atual,
        nova_palavra_passe: nova,
      });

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
    <div className="password-gradiante">
      <div className="password-page">
        <div className="password-card">
          <div className="password-header">
            <h1>Alterar Palavra-passe</h1>

            <button
              type="button"
              className="btn-guardar"
              onClick={handleSubmit}
            >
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
                type={showAtual ? "text" : "password"}
                placeholder="Digite a palavra-passe atual"
                value={atual}
                onChange={(e) => setAtual(e.target.value)}
              />

              <span
                className="eye-icon material-icons"
                onClick={() => setShowAtual(!showAtual)}
              >
                {showAtual ? "visibility_off" : "visibility"}
              </span>
            </div>

            <div className="form-group">
              <label>Nova palavra-passe *</label>

              <input
                type={showNova ? "text" : "password"}
                placeholder="Digite a nova palavra-passe"
                value={nova}
                onChange={(e) => setNova(e.target.value)}
              />

              <span
                className="eye-icon material-icons"
                onClick={() => setShowNova(!showNova)}
              >
                {showNova ? "visibility_off" : "visibility"}
              </span>
            </div>

            <div className="form-group">
              <label>Confirmação da palavra-passe *</label>
              <input
                type={showConfirmacao ? "text" : "password"}
                value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value)}
                className={nova === confirmacao && nova !== "" ? "input-success" : ""}
              />

              {nova === confirmacao && nova !== "" && (
                <span className="success-text">As palavras-passes coincidem</span>
              )}

              <span
                className="eye-icon material-icons"
                onClick={() => setShowConfirmacao(!showConfirmacao)}
              >
                {showConfirmacao ? "visibility_off" : "visibility"}
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
