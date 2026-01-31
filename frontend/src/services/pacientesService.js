import { api } from "./api";

export const pacientesService = {
  criar(dados) {
    return api
      .post("/pacientes/criar", dados)
      .then(res => res.data);
  },

  pesquisar(query) {
    return api
      .get("/pacientes/pesquisar", {
        params: { query }
      })
      .then(res => res.data);
  }
};
