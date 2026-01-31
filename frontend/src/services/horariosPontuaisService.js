import { api } from "./api";

/* ===============================
   CRIAR HORÁRIO PONTUAL
   POST /horarios-pontuais
================================ */
export const criarHorarioPontual = async ({
  data,
  horario_inicio,
  horario_fim,
  notas,
}) => {
  const res = await api.post("/horarios-pontuais", {
    data,
    horario_inicio,
    horario_fim,
    notas,
  });

  return res.data;
};

/* ===============================
   LISTAR HORÁRIOS POR MÉDICO
   GET /horarios-pontuais/medico/:id_medicos
================================ */
export const listarHorariosPontuais = async (id_medicos) => {
  const res = await api.get(`/horarios-pontuais/medico/${id_medicos}`);
  return res.data?.horarios || res.data || [];
};

/* ===============================
   REMOVER HORÁRIO PONTUAL
   DELETE /horarios-pontuais/:id_horarios_pontuais
================================ */
export const removerHorarioPontual = async (id_horarios_pontuais) => {
  const res = await api.delete(`/horarios-pontuais/${id_horarios_pontuais}`);
  return res.data;
};
