import { api } from "./api";

/* ===============================
   LISTAR PACIENTES (PERFIS)
   GET /perfis
================================ */
export const listarPacientes = async () => {
  const res = await api.get("/perfis");
  return res.data;
};

/* ===============================
   CRIAR CONSULTA
   POST /consultas
================================ */
export const criarConsulta = async ({
  id_perfis,
  id_medicos,
  id_tipo_marcacao,
  id_tipo_consultas,
  data_consulta,
  horario_inicio,
  horario_fim,
  observacoes,
}) => {
  const res = await api.post("/consultas", {
    id_perfis,
    id_medicos,
    id_tipo_marcacao,
    id_tipo_consultas,
    data_consulta,
    horario_inicio,
    horario_fim,
    observacoes,
  });

  return res.data;
};

/* ===============================
   CANCELAR CONSULTA
   PUT /consultas/:id/cancelar
================================ */
export const cancelarConsulta = async (id_consultas) => {
  const res = await api.put(`/consultas/${id_consultas}/cancelar`);
  return res.data;
};

/* ===============================
   DETALHES DA CONSULTA
   GET /consultas/:id
================================ */
export const verConsultaDetalhes = async (id_consultas) => {
  const res = await api.get(`/consultas/${id_consultas}`);
  return res.data;
};
