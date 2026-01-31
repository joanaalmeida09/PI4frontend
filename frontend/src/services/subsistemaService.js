import { api } from "./api";

export const listarSubsistemasSaude = () =>
  api.get("/subsistemas-saude").then(res => res.data);
