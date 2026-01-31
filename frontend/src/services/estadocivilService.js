import { api } from "./api";

export const listarEstadosCivis = () =>
  api.get("/estados-civis").then(res => res.data);
