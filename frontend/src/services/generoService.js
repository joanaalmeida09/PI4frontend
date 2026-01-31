import { api } from "./api";

export const listarGeneros = () =>
  api.get("/generos").then(res => res.data);