import "../../styles/calendarioSemanal.css";


export default function CalendarioSemanal({
  dataSelecionada,
  consultas = [],
}) {
  /* SEG → SEX */
  const inicioSemana = new Date(dataSelecionada);
  const diaSemana = inicioSemana.getDay() || 7;
  inicioSemana.setDate(inicioSemana.getDate() - diaSemana + 1);

  const diasSemana = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(inicioSemana);
    d.setDate(inicioSemana.getDate() + i);
    return d;
  });

  /* 09:30 → 19:30 (15 em 15 min) */
  const horas = [];
  let h = 9;
  let m = 30;

  while (h < 19 || (h === 19 && m <= 30)) {
    horas.push(
      `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
    );
    m += 15;
    if (m === 60) {
      h++;
      m = 0;
    }
  }

  return (
    <div className="calendario-semanal">

      <div className="cabecalho">
        <div className="col-hora">Hora</div>
        {diasSemana.map((dia) => (
          <div key={dia.toISOString()} className="col-dia">
            {dia.toLocaleDateString("pt-PT", {
              weekday: "short",
              day: "numeric",
            })}
          </div>
        ))}
      </div>

      <div className="corpo-scroll">
        {horas.map((hora) => (
          <div key={hora} className="linha-hora">
            <div className="hora">{hora}</div>

            {diasSemana.map((dia) => {
              const dataISO = dia.toISOString().split("T")[0];
              const consulta = consultas.find(
                (c) =>
                  c.data === dataISO &&
                  c.horario_inicio === hora
              );

              return (
                <div key={dataISO + hora} className="celula">
                  {consulta && (
                    <div className="consulta-bloco">
                      Consulta
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
