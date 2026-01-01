import { useEffect, useState } from "react";
import "../components_calendario/modalDetalhesConsulta.css";

export default function ModalDetalhesConsulta({
  consulta,
  medicos = [],
  tiposConsulta = [],
  tiposMarcacao = [],
  aoFechar,
  aoGuardar,
  aoCancelar,
}) {
    console.log("CONSULTA:", form);
  const [emEdicao, setEmEdicao] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [form, setForm] = useState(null);
  const [nomeTipoConsulta, setNomeTipoConsulta] = useState("—");
  const [nomeTipoMarcacao, setNomeTipoMarcacao] = useState("—");
  
  useEffect(() => {
    if (consulta) {
      setForm(consulta);
      setEmEdicao(false);
      setMostrarConfirmacao(false);
    }
  }, [consulta]);

  useEffect(() => {
    if (!form) return;

    if (tiposConsulta.length > 0) {
      const tipo = tiposConsulta.find(
        t => t.id_tipo_consultas === form.id_tipo_consultas
      );
      setNomeTipoConsulta(tipo?.designacao || "—");
    }

    if (tiposMarcacao.length > 0) {
      const marcacao = tiposMarcacao.find(
        t => t.id_tipo_marcacao === form.id_tipo_marcacao
      );
      setNomeTipoMarcacao(marcacao?.designacao || "—");
    }
  }, [form, tiposConsulta, tiposMarcacao]);

  if (!consulta || !form) return null;

  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  // 🔹 obter nome do médico pelo id
  const nomeMedico =
    medicos.find(m => m.id_medicos === form.id_medicos)?.nome_med || "—";

  return (
    <>
      {/* OVERLAY */}
      <div className="modal-overlay">
        <div className="modal-detalhes">

          {/* HEADER */}
          <div className="modal-header">
            <h2>Informação da consulta</h2>
            <button className="btn-fechar" onClick={aoFechar}>✕</button>
          </div>

          {/* CONTEÚDO */}
          <div className="modal-body">
            <div className="col-esquerda">
              <Campo label="Data" valor={form.data_consulta} />
              <Campo
                label="Hora"
                valor={`${form.horario_inicio} - ${form.horario_fim || ""}`}
              />
              <Campo label="Médico/a" valor={nomeMedico} />

              <Campo
                label="Paciente"
                name="paciente"
                valor={form.paciente}
                emEdicao={emEdicao}
                onChange={alterarCampo}
              />

              <Campo label="Tipo de consulta" valor={nomeTipoConsulta} />

              <Campo label="Tipo de marcação" valor={nomeTipoMarcacao} />
            </div>

            <div className="col-direita">
              <label>Observações</label>
              {emEdicao ? (
                <textarea
                  name="observacoes"
                  value={form.observacoes || ""}
                  onChange={alterarCampo}
                />
              ) : (
                <div className="campo-leitura">
                  {form.observacoes || "—"}
                </div>
              )}
            </div>
          </div>

          {/* AÇÕES */}
          <div className="modal-acoes">
            {!emEdicao ? (
              <>
                <button
                  className="btn-primario"
                  onClick={() => setEmEdicao(true)}
                >
                  Editar Consulta
                </button>

                <button
                  className="btn-perigo"
                  onClick={() => setMostrarConfirmacao(true)}
                >
                  Cancelar Consulta
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn-primario"
                  onClick={() => {
                    aoGuardar?.(form);
                    setEmEdicao(false);
                  }}
                >
                  Guardar
                </button>

                <button
                  className="btn-secundario"
                  onClick={() => {
                    setForm(consulta);
                    setEmEdicao(false);
                  }}
                >
                  Cancelar edição
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* CONFIRMAÇÃO CANCELAR */}
      {mostrarConfirmacao && (
        <div className="modal-overlay">
          <div className="modal-confirmacao">
            <h3>Cancelar consulta</h3>
            <p>Tens a certeza que desejas cancelar esta consulta?</p>

            <div className="modal-acoes">
              <button
                className="btn-secundario"
                onClick={() => setMostrarConfirmacao(false)}
              >
                Cancelar
              </button>

              <button
                className="btn-perigo"
                onClick={() => {
                  aoCancelar?.(consulta.id_consultas);
                  setMostrarConfirmacao(false);
                  aoFechar();
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* COMPONENTE DE CAMPO */
function Campo({ label, valor, name, emEdicao, onChange }) {
  return (
    <div className="campo">
      <label>{label}</label>
      {emEdicao && name ? (
        <input
          name={name}
          value={valor || ""}
          onChange={onChange}
        />
      ) : (
        <div className="campo-leitura">{valor || "—"}</div>
      )}
    </div>
  );
}
