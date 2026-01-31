import { api } from "./api";

export async function listarTiposMarcacao() {
  const res = await api.get("/tipos-marcacao");
  return res.data;
}
