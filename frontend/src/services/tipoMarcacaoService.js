import { api } from "./api";

export async function listarTiposMarcacao() {
  const res = await api.get("/tipo-marcacao");
  return res.data;
}
