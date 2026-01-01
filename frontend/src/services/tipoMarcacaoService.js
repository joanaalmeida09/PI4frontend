import { api } from "./api";

export const tipoMarcacaoService = {
  async listar() {
    const res = await api.get("/tipo-marcacao");
    return res.data;
  },
};
