import { useState, useEffect } from "react";
import { api } from "../../services/api";
import "../../styles/criarMedico.css";

export default function CriarMedico() {
  const [nome, setNome] = useState("");
  const [nOmd, setNOmd] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [alcunha, setAlcunha] = useState("");
  const [email, setEmail] = useState("");

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [loading, setLoading] = useState(false);
  const [especialidades, setEspecialidades] = useState([]);
  const [carregandoEspecialidades, setCarregandoEspecialidades] = useState(true);

  // Buscar especialidades ao carregar o componente
  useEffect(() => {
    const buscarEspecialidades = async () => {
      try {
        const response = await api.get("/especialidades");
        setEspecialidades(response.data);
      } catch (err) {
        console.error("Erro ao buscar especialidades:", err);
        setErro("Erro ao carregar especialidades.");
      } finally {
        setCarregandoEspecialidades(false);
      }
    };

    buscarEspecialidades();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); // impede submit fantasma
    setErro("");
    setSucesso("");

    // validações básicas
    if (!nome || !email || !especialidade) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/medicos", {
        nome_med: nome,
        n_omd: nOmd ? Number(nOmd) : null,
        id_especialidades: Number(especialidade),
        alcunha: alcunha || null,
        email,
      });
      
      setSucesso(response.data.message || "Médico criado com sucesso.");

      // limpar formulário
      setNome("");
      setNOmd("");
      setEspecialidade("");
      setAlcunha("");
      setEmail("");

      // esconder mensagem após 4s
      setTimeout(() => setSucesso(""), 4000);

    } catch (err) {
      setErro(err.response?.data?.message || "Erro ao criar médico.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="medico-gradiante">
    <div className="medico-page">
      <div className="medico-card">

        {/* HEADER */}
        <div className="medico-header">
          <h1>Criar Médico</h1>
          <button
            type="submit"
            className="btn-guardar"
            form="criar-medico-form"
            disabled={loading}
          >
            {loading ? "A guardar..." : "Guardar"}
          </button>
        </div>

        {/* mensagens */}
        {erro && <p style={{ color: "red", marginBottom: "15px" }}>{erro}</p>}
        {sucesso && <p style={{ color: "green", marginBottom: "15px" }}>{sucesso}</p>}

        <form
          id="criar-medico-form"
          className="medico-form"
          onSubmit={handleSubmit}
        >
          {/* linha 1 */}
          <div className="form-row">
            <div className="form-group">
              <label>Nome completo *</label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Dr. João Silva"
              />
            </div>

            <div className="form-group">
              <label>Nº OMD</label>
              <input
                type="text"
                value={nOmd}
                onChange={(e) => setNOmd(e.target.value)}
                placeholder="Ex: 12345"
              />
            </div>

            <div className="form-group">
              <label>Especialidade *</label>
              <select
                value={especialidade}
                onChange={(e) => setEspecialidade(e.target.value)}
                disabled={carregandoEspecialidades}
              >
                <option value="">
                  {carregandoEspecialidades ? "A carregar..." : "Selecionar"}
                </option>
                {especialidades.map((esp) => (
                  <option key={esp.id_especialidades} value={esp.id_especialidades}>
                    {esp.designacao}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* linha 2 */}
          <div className="form-row">
            <div className="form-group">
              <label>Alcunha</label>
              <input
                type="text"
                value={alcunha}
                onChange={(e) => setAlcunha(e.target.value)}
                placeholder="Ex: JS"
              />
              <small className="helper-text">
                Nome abreviado para identificar o médico na agenda.
              </small>
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@email.com"
              />
            </div>
          </div>
        </form>

        <div className="form-info">
          <span className="info-icon">i</span>
          <span>
            Os elementos que contenham <strong>*</strong> são de carácter obrigatório.
          </span>
        </div>

      </div>
    </div>
    </div>
  );
}
