import { DiasBloqueados } from "../../data_agenda/DiasBloqueados";
import { Feriados } from "../../data_agenda/Feriados";

export default function DiaSemanal({
  data,
  consultas = [],
  medicoSelecionado,
  dataSelecionada,
  aoSelecionarData,
}) {
  if (!data) return <div className="dia vazio" />;

  const dataISO = data.toISOString().split("T")[0];

  const hoje =
    new Date().toDateString() === data.toDateString();

  const selecionado =
    dataSelecionada?.toDateString() === data.toDateString();

  const bloqueado = DiasBloqueados.includes(dataISO);

  const consultasDoDia = consultas.filter(c => {
    const mesmaData = c.date === dataISO;
    const mesmoMedico =
      medicoSelecionado === "todos" ||
      c.doctorId === medicoSelecionado;
    return mesmaData && mesmoMedico;
  });

  return (
    <div
      className={`dia
        ${hoje ? "hoje" : ""}
        ${selecionado ? "selecionado" : ""}
        ${bloqueado ? "bloqueado" : ""}
      `}
      onClick={() => !bloqueado && aoSelecionarData(data)}
    >
      <div className="dia-topo">
        <span className="numero-dia">{data.getDate()}</span>
        {bloqueado && <span className="cadeado">🔒</span>}
      </div>

      {Feriados[dataISO] && (
        <div className="feriado">
          {Feriados[dataISO]}
        </div>
      )}

      {!bloqueado &&
        consultasDoDia.map(consulta => (
          <div key={consulta.id} className="etiqueta-consulta">
            {consulta.doctorName}
          </div>
        ))}
    </div>
  );
}
