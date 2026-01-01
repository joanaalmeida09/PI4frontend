import { obterMatrizCalendario } from "../../utils/CalendarioUtils";

export default function CalendarioMensal({
  dataSelecionada,
  aoSelecionarData,
  agendaMensal = [],
}) {
  const ano = dataSelecionada.getFullYear();
  const mes = dataSelecionada.getMonth();

  const matriz = obterMatrizCalendario(ano, mes);

  const mapaDias = {};
  agendaMensal.forEach(d => {
    mapaDias[d.data] = d;
  });

  return (
    <div className="calendario">
      <div className="calendario-semana">
        {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map(d => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="calendario-grelha">
        {matriz.map((data, idx) => {
          if (!data) return <div key={idx} className="dia vazio" />;

          const dataISO = data.toISOString().split("T")[0];
          const info = mapaDias[dataISO];

          return (
            <div
              key={idx}
              className={`dia ${info?.bloqueado ? "bloqueado" : ""}`}
              onClick={() => aoSelecionarData(data)}
            >
              <span className="numero-dia">{data.getDate()}</span>

              {info && (
                <div className={`ocupacao ${info.ocupacao}`}>
                  {info.total_consultas} consultas
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
