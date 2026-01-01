import { api } from "./api";

export const tiposConsultaService = {
  async listar() {
    const res = await api.get("/tipos-consulta");
    return res.data;
  },
};
