import { api } from "./api";

export async function listarTiposConsulta() {
  const res = await api.get("/tipos-consulta");
  return res.data;
}
