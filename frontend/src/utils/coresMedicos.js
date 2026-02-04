// Cores fixas por médico
export const CORES_MEDICOS = {
  1: "#8B6640", // Diogo Calçada
  2: "#B49B6D", // Silvia Coimbra
  3: "#4E3E30", // Melissa Pinto
};

export function corDoMedico(id_medicos) {
  if (!id_medicos) return "#ccc";
  return CORES_MEDICOS[id_medicos] || "#b09677"; // fallback
}
