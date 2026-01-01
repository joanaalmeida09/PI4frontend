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

  // Dias vazios antes do dia 1
  for (let i = 0; i < diaInicio; i++) {
    dias.push(null)
  }

  // Dias do mês
  for (let dia = 1; dia <= ultimoDiaDoMes.getDate(); dia++) {
    dias.push(new Date(ano, mes, dia))
  }

  // Completar até múltiplo de 7
  while (dias.length % 7 !== 0) {
    dias.push(null)
  }

  return dias
}
