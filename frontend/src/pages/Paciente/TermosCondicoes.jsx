import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import "../../styles/termosCondicoes.css";


export default function TermosCondicoes() {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAlreadySigned, setIsAlreadySigned] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const utilizador = JSON.parse(localStorage.getItem("utilizador") || "{}");
    if (utilizador.id_tipo_utilizadores === 1 && utilizador.consentimento_estado === "assinado") {
      setIsAlreadySigned(true);
      setAccepted(true);
    }
  }, []);

  // Pequena função para decodificar o payload do JWT (não valida assinatura)
  const parseJwt = (token) => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = parts[1];
      // base64url -> base64
      const b64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64.padEnd(b64.length + (4 - (b64.length % 4)) % 4, '=');
      return JSON.parse(window.atob(padded));
    } catch (e) {
      return null;
    }
  };

  const handleToggle = () => {
    setAccepted((s) => !s);
    setError("");
  };

  const handleAccept = async () => {
    setError("");
    if (!accepted) {
      setError("Tem de marcar a caixa para aceitar os termos.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Usuário não autenticado.");

      const payload = parseJwt(token);
      const id_perfis = payload?.id_perfis;
      if (!id_perfis) throw new Error("Perfil do utilizador não encontrado no token.");

      await api.put(`/consentimentos/${id_perfis}/assinar`);

      // Atualizar o estado no localStorage para não mostrar a página novamente
      const utilizador = JSON.parse(localStorage.getItem("utilizador") || "{}");
      utilizador.consentimento_estado = "assinado";
      localStorage.setItem("utilizador", JSON.stringify(utilizador));

      // Redirecionar para a página da agenda (consultas)
      navigate("/paciente/consultas");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || "Erro ao aceitar os termos.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-gradiante">
    <div className="termos-page">
      <div className="termos-card">
        <h1>Termos e Condições</h1>

        <div className="termos-content">

          <h2>1. Identificação do responsável pelo tratamento</h2>
          <p>
            CLINIMOLELOS, LDA, sociedade comercial por quotas, com o NIPC
            nº508353424 e com sede na Rua Dr. Adriano Figueiredo, nº 158, Pedra
            da Vista, 3460 Tondela Contato do EPD (Encarregado da Proteção de
            Dados) xxxxx@xxxxx
          </p>

          <h2>2. Informação, consentimento e finalidade do tratamento</h2>
          <p>
            A Lei da Proteção de Dados Pessoais (em diante “LPD”) e o
            Regulamento Geral de Proteção de Dados (Regulamento (UE) 2016/679 do
            Parlamento Europeu e do Conselho de 27 de abril de 2016, em diante
            “RGPD”) e a Lei 58/2019, de 8 de agosto, asseguram a proteção das
            pessoas singulares no que diz respeito ao tratamento de dados
            pessoais e à livre circulação desses dados. Mediante a aceitação da
            presente Política de Privacidade e/ou Termos e Condições o
            utilizador presta o seu consentimento informado, expresso, livre e
            inequívoco para que os dados pessoais fornecidos sejam incluídos num
            ficheiro da responsabilidade da CLINIMOLELOS, cujo tratamento nos
            termos do RGPD cumpre as medidas de segurança técnicas e
            organizativas adequadas. Os dados presentes nesta base são
            unicamente os dados prestados pelos próprios, progenitores em caso
            de menores, maiores acompanhados ou cuidadores informais, na altura
            do seu registo, sendo tratados apenas para a criação do histórico
            clínico do utente.Em caso algum será solicitada informação sobre convicções filosóficas ou políticas, filiação partidária ou sindical, fé religiosa, vida privada e origem racial. Os dados recolhidos não serão cedidos a outras pessoas ou outras entidades, sem o consentimento prévio do titular dos dados. 
          </p>

          <h2>3. Medidas de segurança</h2>
          <p>
            A CLINIMOLELOS, declara que implementou e continuará a implementar as medidas de segurança de natureza técnica e organizativa necessárias para garantir a segurança dos dados de carácter pessoal e clínico que lhe sejam fornecidos visando evitar a sua alteração, perda, tratamento e/ou acesso não autorizado, tendo em conta o estado atual da tecnologia, a natureza dos dados armazenados e os riscos a que estão expostos bem como garante a confidencialidade dos mesmos.
          </p>

          <h2>4. Exercício dos direitos</h2>
          <p>
            O titular dos dados pessoais ou os representantes legais podem exercer a todo o tempo, os seus direitos de acesso, retificação, apagamento, limitação, oposição e portabilidade.
          </p>

          <h2>5. Prazo de conservação</h2>
          <p>
            A clínica apenas trata os dados pessaois durante o período que se revele necessário ao cumprimento da sua finalidade (criação de histórico de saúde do utente), sem prejuízo dos dados serem conservados por um período superior, por exigências legais.
          </p>
          <h2>6. Autoridade de controlo</h2>
          <p>
            Nos termos legais, o titular dos dados tem o direito de apresentar uma reclamação em matéria de proteção de dados pessoais à autoridade de controlo competente, a Comissão Nacional de Proteção de Dados (CNPD).
          </p>
        </div>

        {!isAlreadySigned ? (
          <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                onClick={() => setAccepted(!accepted)}
                aria-pressed={accepted}
                title="Aceitar termos"
                style={{
                  width: 24,
                  height: 24,
                  border: '1px solid #999',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: accepted ? '#8B7355' : 'white',
                  color: accepted ? 'white' : 'black',
                  cursor: 'pointer',
                  borderRadius: 4,
                  fontWeight: 'bold',
                  fontSize: 14
                }}
              >
                {accepted ? 'X' : ''}
              </button>
              <span style={{ color: '#000' }}>Li e aceito os termos e condições</span>
            </div>

            <button
              onClick={handleAccept}
              disabled={!accepted || loading}
              style={{
                padding: '10px 20px',
                background: accepted ? '#8B7355' : '#ccc',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: accepted && !loading ? 'pointer' : 'not-allowed',
                fontWeight: 600
              }}
            >
              {loading ? 'A aceitar...' : 'Continuar'}
            </button>
          </div>
        ) : (
          <div style={{ marginTop: 20, textAlign: 'center', padding: '10px', backgroundColor: '#e6f4ea', borderRadius: '6px' }}>
            <span style={{ color: '#2e7d32', fontWeight: 600 }}>
              Você já aceitou estes termos e condições.
            </span>
          </div>
        )}

        {error && <p style={{ color: 'red', marginTop: 10 }}>{error}</p>}

      </div>
    </div>
    </div>
  );
}

