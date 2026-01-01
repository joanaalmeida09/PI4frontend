export default function FiltroMedicos({
  medicos = [],
  medicoSelecionado,
  aoSelecionarMedico,
}) {
  return (
    <select
      value={medicoSelecionado}
      onChange={e => aoSelecionarMedico(e.target.value)}
    >
      <option value="todos">Todos os médicos</option>
      {medicos.map(m => (
        <option key={m.id_medicos} value={m.id_medicos}>
          {m.nome_med}
        </option>
      ))}
    </select>
  );
}
