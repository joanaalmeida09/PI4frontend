import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/recuppasse.css";
import LogoCliniMolelosBranco from "../../assets/LogoCliniMolelosBranco.png";

export default function RecuperarPasse() {
  const navigate = useNavigate();

  const [fase, setFase] = useState(1); // 1: pedir email, 2: código, 3: nova password
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [novaPalavraPasse, setNovaPalavraPasse] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [loading, setLoading] = useState(false);

  const VoltarAnterior = () => navigate(-1);

  const handlePedirCodigo = async (e) => {
    e.preventDefault();
    setErro(""); setSucesso(""); setLoading(true);
    try {
      const res = await axios.post(
        "https://pi4backend.onrender.com/auth/forgot-password",
        { email }
      );
      setSucesso(res.data.message); setFase(2);
    } catch (err) {
      setErro(err.response?.data?.message || "Erro ao enviar código.");
    } finally { setLoading(false); }
  };

  const handleVerificarCodigo = async (e) => {
    e.preventDefault();
    setErro(""); setSucesso(""); setLoading(true);
    try {
      const res = await axios.post(
        "https://pi4backend.onrender.com/auth/verify-reset-code",
        { email, codigo }
      );
      setSucesso(res.data.message); setFase(3);
    } catch (err) {
      setErro(err.response?.data?.message || "Código inválido.");
    } finally { setLoading(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErro(""); setSucesso(""); setLoading(true);
    try {
      const res = await axios.post(
        "https://pi4backend.onrender.com/auth/reset-password",
        { email, codigo, nova_palavra_passe: novaPalavraPasse }
      );
      setSucesso(res.data.message);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setErro(err.response?.data?.message || "Erro ao resetar password.");
    } finally { setLoading(false); }
  };

  return (
    <div className="recuppasse-page">
      <div className="recuppasse-left">
        <img src={LogoCliniMolelosBranco} alt="Logo" className="recuppasse-left-img" />
      </div>

      <div className="recuppasse-right">
        <div className="recuppasse-header">
          <h1>Recuperar Palavra-Passe</h1>
          <p><strong>1.</strong> Insira o email associado à sua conta para recuperar a palavra-passe.</p>
          <p><strong>2.</strong> Insira o código de 5 dígitos que irá receber no email para confirmar a sua identidade. </p>
                  <p><strong>3.</strong> Insira uma nova palavra-passe. </p>

        </div>

        {/* Fase 1 */}
        {fase === 1 && (
          <form onSubmit={handlePedirCodigo} className="recuppasse-form">
            <label><strong>Email</strong></label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemplo@email.com"
              required
            />
            {erro && <p className="recuppasse-error">{erro}</p>}
            {sucesso && <p className="recuppasse-success">{sucesso}</p>}
            <button type="submit" disabled={loading}>
              {loading ? "A enviar..." : "Enviar Código"}
            </button>
          </form>
        )}

        {/* Fase 2 */}
        {fase === 2 && (
          <form onSubmit={handleVerificarCodigo} className="recuppasse-form">
            <label><strong>Código de Recuperação</strong></label>
            <input
              type="text"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Insira o código recebido"
              required
            />
            {erro && <p className="recuppasse-error">{erro}</p>}
            {sucesso && <p className="recuppasse-success">{sucesso}</p>}
            <button type="submit" disabled={loading}>
              {loading ? "A verificar..." : "Verificar Código"}
            </button>
          </form>
        )}

        {/* Fase 3 */}
        {fase === 3 && (
          <form onSubmit={handleResetPassword} className="recuppasse-form">
            <label><strong>Nova palavra-passe</strong></label>
            <input
              type="password"
              value={novaPalavraPasse}
              onChange={(e) => setNovaPalavraPasse(e.target.value)}
              placeholder="Insira uma nova palavra-passe"
              required
            />
            {erro && <p className="recuppasse-error">{erro}</p>}
            {sucesso && <p className="recuppasse-success">{sucesso}</p>}
            <button type="submit" disabled={loading}>
              {loading ? "A redefinir..." : "Redefinir Palavra-Passe"}
            </button>
          </form>
        )}

        <button className="recuppasse-back" onClick={VoltarAnterior}>
          Voltar à página inicial
        </button>
      </div>
    </div>
  );
}
