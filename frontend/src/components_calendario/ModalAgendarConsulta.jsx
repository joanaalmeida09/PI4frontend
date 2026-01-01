import { useEffect, useState } from "react";
import "../styles/modalAgendarConsulta.css";
import { Link } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';


export default function ModalAgendarConsulta({
  dataSelecionada,
  medicos,
  aoFechar,
  aoGuardar,
}) {
  const [form, setForm] = useState({
    id_medicos: "",
    id_pacientes: "", // pode ficar vazio por agora
    data: "",
    hora_inicio: "",
    hora_fim: "",
    tipo_consulta: "",
    observacoes: "",
  });

  /* 🔹 pré-preencher data */
  useEffect(() => {
    if (dataSelecionada) {
      setForm((prev) => ({
        ...prev,
        data: dataSelecionada.toISOString().split("T")[0],
      }));
    }
  }, [dataSelecionada]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.id_medicos ||
      !form.data ||
      !form.hora_inicio ||
      !form.hora_fim
    ) {
      alert("Preenche todos os campos obrigatórios");
      return;
    }

    aoGuardar(form);
  }

  return (
    <div className="modal-overlay">
      <div className="modal-agendar">
        {/* HEADER */}
        <div className="modal-header">
          <h2>Agendar Consulta</h2>
          <Link to="/backoffice/pacientes/criar" className="btn-criar">
            <FaPlus style={{ marginRight: '8px' }} />
            Criar Paciente
          </Link>
        </div>



        {/* FORM */}
        <form className="modal-form" onSubmit={handleSubmit}>
          {/* PACIENTE */}
          <label>Paciente</label>
          <input
            type="text"
            placeholder="Ex: João Silva Marques"
            name="id_pacientes"
            value={form.id_pacientes}
            onChange={handleChange}
          />

          <div className="linha">
            {/* MÉDICO */}
            <div>
              <label>Médico/a</label>
              <select
                name="id_medicos"
                value={form.id_medicos}
                onChange={handleChange}
              >
                <option value="">Escolha um médico...</option>
                {medicos.map((m) => (
                  <option key={m.id_medicos} value={m.id_medicos}>
                    {m.nome_med}
                  </option>
                ))}
              </select>
            </div>

            {/* TIPO */}
            <div>
              <label>Tipo de Consulta</label>
              <select
                name="tipo_consulta"
                value={form.tipo_consulta}
                onChange={handleChange}
              >
                <option value="">Escolha a especialidade</option>
                <option value="Primeira Consulta">Primeira Consulta</option>
                <option value="Limpeza">Limpeza</option>
                <option value="Avaliação">Avaliação</option>
              </select>
            </div>
          </div>

          <div className="linha">
            {/* DATA */}
            <div>
              <label>Data</label>
              <input
                type="date"
                name="data"
                value={form.data}
                onChange={handleChange}
              />
            </div>

            {/* HORAS */}
            <div className="horas">
              <div>
                <label>Início</label>
                <input
                  type="time"
                  name="hora_inicio"
                  value={form.hora_inicio}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Fim</label>
                <input
                  type="time"
                  name="hora_fim"
                  value={form.hora_fim}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* OBSERVAÇÕES */}
          <label>Observações</label>
          <textarea
            name="observacoes"
            placeholder="Escreva aqui algo..."
            value={form.observacoes}
            onChange={handleChange}
          />

          {/* AÇÕES */}
          <div className="modal-acoes">
            <button
              type="button"
              className="btn-cancelar"
              onClick={aoFechar}
            >
              Cancelar
            </button>

            <button type="submit" className="btn-guardar">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
