export default function CalendarioSemanal({
  dataSelecionada,
  consultas,
  medicoSelecionado,
}) {
  const inicioSemana = new Date(dataSelecionada)
  inicioSemana.setDate(
    inicioSemana.getDate() - inicioSemana.getDay() + 1
  )

  const diasSemana = Array.from({ length: 5 }, (_, i) => {
    const dia = new Date(inicioSemana)
    dia.setDate(inicioSemana.getDate() + i)
    return dia
  })

  const horas = [
    '09:00','09:30','10:00','10:30',
    '11:00','11:30','12:00','12:30',
    '14:00','14:30','15:00','15:30',
    '16:00','16:30','17:00',
  ]

  return (
    <div className="calendario-semanal">
      <div className="linha-cabecalho">
        <div>Horas</div>
        {diasSemana.map(dia => (
          <div key={dia}>
            {dia.toLocaleDateString('pt-PT', {
              weekday: 'long',
              day: 'numeric',
            })}
          </div>
        ))}
      </div>

      {horas.map(hora => (
        <div key={hora} className="linha-hora">
          <div className="hora">{hora}</div>

          {diasSemana.map(dia => {
            const dataISO = dia.toISOString().split('T')[0]

            const consulta = consultas.find(c =>
              c.date === dataISO &&
              c.time === hora &&
              (medicoSelecionado === 'all' ||
                c.doctorId === medicoSelecionado)
            )

            return (
              <div key={dataISO + hora} className="celula">
                {consulta && (
                  <div className="consulta-semanal">
                    {consulta.doctorName}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
