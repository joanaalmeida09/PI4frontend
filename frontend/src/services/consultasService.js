import { api } from "./api";

export const consultasService = {
  criarConsulta: async (payload) => {
    const res = await api.post("/consultas/criar", payload);
    return res.data;
  },

  editarConsulta: async (id, payload) => {
    const res = await api.put(`/consultas/editar/${id}`, payload);
    return res.data;
  },

  cancelarConsulta: async (id) => {
    const res = await api.put(`/consultas/cancelar/${id}`);
    return res.data;
  },

  verDetalhes: async (id) => {
    const res = await api.get(`/consultas/${id}`);
    return res.data;
  },
};
