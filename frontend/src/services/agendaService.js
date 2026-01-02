import { api } from "./api";

export const agendaService = {
  /* =======================
     AGENDA
  ======================= */

  mensal(ano, mes, id_medicos) {
    return api
      .get("/agenda/mensal", {
        params: { ano, mes, id_medicos },
      })
      .then((res) => res.data);
  },

  consultasPorDia(data, id_medicos) {
    return api
      .get("/agenda/dia", {
        params: { data, id_medicos },
      })
      .then((res) => res.data);
  },

  /* =======================
     DIAS BLOQUEADOS
  ======================= */

  bloquearDia(payload) {
    // payload esperado:
    // { data: "YYYY-MM-DD", motivo: "texto" }
    return api
      .post("/dias-bloqueados", payload)
      .then((res) => res.data);
  },

  /* =======================
     HORÁRIOS PONTUAIS
  ======================= */

  criarHorarioPontual(payload) {
    // payload esperado:
    // {
    //   data: "YYYY-MM-DD",
    //   horario_inicio: "HH:mm",
    //   horario_fim: "HH:mm",
    //   notas: "texto"
    // }
    return api
      .post("/horarios-pontuais", payload)
      .then((res) => res.data);
  },

  listarHorariosPontuais(id_medicos) {
    return api
      .get(`/horarios-pontuais/medico/${id_medicos}`)
      .then((res) => res.data.horarios);
  },

  removerHorarioPontual(id_horarios_pontuais) {
    return api
      .delete(`/horarios-pontuais/${id_horarios_pontuais}`)
      .then((res) => res.data);
  },
};
