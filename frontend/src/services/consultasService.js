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
   POST /consultas/criar  <-- CORRIGIDO AQUI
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
  // ADICIONADO O /criar PARA EVITAR O ERRO 404
  const res = await api.post("/consultas/criar", {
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

/* ===============================
   ATUALIZAR CONSULTA
   PUT /consultas/editar/:id
================================ */
export const atualizarConsulta = async (id_consultas, dados) => {
  const res = await api.put(`/consultas/editar/${id_consultas}`, dados);
  return res.data;
};