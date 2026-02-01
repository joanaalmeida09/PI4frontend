/**
 * Gera a matriz de dias para o calendário mensal
 * Semana começa à SEGUNDA-FEIRA
 */
export const obterMatrizCalendario = (ano, mes) => {
  const primeiroDiaDoMes = new Date(ano, mes, 1)
  const ultimoDiaDoMes = new Date(ano, mes + 1, 0)

  // Converter domingo (0) para 6, segunda (1) para 0, etc.
  const diaInicio = (primeiroDiaDoMes.getDay() + 6) % 7

  const dias = []

  // Adicionar dias do mês anterior
  if (diaInicio > 0) {
    const mesAnterior = mes === 0 ? 11 : mes - 1
    const anoAnterior = mes === 0 ? ano - 1 : ano
    const ultimoDiaMesAnterior = new Date(anoAnterior, mesAnterior + 1, 0).getDate()
    
    for (let i = diaInicio - 1; i >= 0; i--) {
      const dia = new Date(anoAnterior, mesAnterior, ultimoDiaMesAnterior - i)
      dia.outroMes = true
      dias.push(dia)
    }
  }

  // Adicionar dias do mês atual
  for (let dia = 1; dia <= ultimoDiaDoMes.getDate(); dia++) {
    dias.push(new Date(ano, mes, dia))
  }

  // Adicionar dias do mês seguinte para completar
  const mesSeguinte = mes === 11 ? 0 : mes + 1
  const anoSeguinte = mes === 11 ? ano + 1 : ano
  let diaProximo = 1
  
  while (dias.length % 7 !== 0) {
    const dia = new Date(anoSeguinte, mesSeguinte, diaProximo)
    dia.outroMes = true
    dias.push(dia)
    diaProximo++
  }

  return dias
}
