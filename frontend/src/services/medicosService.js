import { api } from "./api";

export const medicosService = {
  listar() {
    return api.get("/medicos").then(res => res.data);
  },
};
