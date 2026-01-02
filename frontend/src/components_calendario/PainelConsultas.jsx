export default function PainelConsultas({
  consultas = [],
  medicos = [],
  data,
  medicoSelecionado,
  onBloquearDia,
  onAbrirHorarioPontual,
  aoSelecionarConsulta,
}) {
  const obterNomeMedico = (id) =>
    medicos.find((m) => m.id_medicos === id)?.nome_med || "—";

  const mostrarAcoes = medicoSelecionado && medicoSelecionado !== "todos";

  return (
    <aside className="painel-consultas">
      <h3>Consultas</h3>

      <span className="data-consultas">
        {data.toLocaleDateString("pt-PT")}
      </span>

      {mostrarAcoes && (
        <div className="acoes-dia">
          <button
            className="btn-dia"
            onClick={() => onBloquearDia && onBloquearDia()}
          >
            Bloquear dia
          </button>

          <button
            className="btn-dia"
            onClick={() =>
              onAbrirHorarioPontual && onAbrirHorarioPontual()
            }
          >
            Abrir horário pontual
          </button>
        </div>
      )}

      {consultas.length === 0 && (
        <p className="sem-consultas">
          Sem consultas para este dia
        </p>
      )}

      {consultas.map((c) => (
        <div key={c.id_consultas} className="consulta-card">
          <strong>{c.horario_inicio}</strong>
          <p>Médico: {obterNomeMedico(c.id_medicos)}</p>
          <p>Estado: {c.estado}</p>

          <button
            className="ver-mais"
            onClick={() => aoSelecionarConsulta(c)}
          >
            Ver detalhes
          </button>
        </div>
      ))}
    </aside>
  );
}
