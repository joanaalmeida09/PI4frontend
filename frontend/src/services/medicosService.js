import { api } from "./api";

/* ===============================
   LISTAR MÉDICOS
   GET /medicos
================================ */
export const listarMedicos = async () => {
  const res = await api.get("/medicos");
  return res.data;
};
