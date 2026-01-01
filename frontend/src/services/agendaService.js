import { api } from "./api";

export const agendaService = {
  mensal(ano, mes, id_medicos) {
    return api.get("/agenda/mensal", {
      params: { ano, mes, id_medicos },
    }).then(res => res.data);
  },

  consultasPorDia(data, id_medicos) {
    return api.get("/agenda/dia", {
      params: { data, id_medicos },
    }).then(res => res.data);
  },
};
