import { api } from "./api";

/* ===============================
   BLOQUEAR DIA
   POST /dias-bloqueados
================================ */
export const bloquearDia = async ({ data, motivo }) => {
  const res = await api.post("/dias-bloqueados", {
    data,
    motivo,
  });

  return res.data;
};

/* ===============================
   LISTAR DIAS BLOQUEADOS
   GET /dias-bloqueados
================================ */
export const listarDiasBloqueados = async () => {
  const res = await api.get("/dias-bloqueados");
  return res.data.dias ?? res.data;
};

/* ===============================
   REMOVER BLOQUEIO
   DELETE /dias-bloqueados/:id
================================ */
export const removerBloqueio = async (id_dias_bloqueados) => {
  const res = await api.delete(`/dias-bloqueados/${id_dias_bloqueados}`);
  return res.data;
};

/* ===============================
   DESBLOQUEAR DIA (alias para removerBloqueio)
   DELETE /dias-bloqueados/:id
================================ */
export const desbloquearDia = async (id_dias_bloqueados) => {
  return removerBloqueio(id_dias_bloqueados);
};
