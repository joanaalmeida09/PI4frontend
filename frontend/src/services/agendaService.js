import { api } from "./api";

/* ===============================
   AGENDA MENSAL
   GET /agenda/mensal
================================ */
export const obterAgendaMensal = async ({ ano, mes, id_medicos }) => {
  const res = await api.get("/agenda/mensal", {
    params: {
      ano,
      mes,
      ...(id_medicos && { id_medicos }),
    },
  });

  return res.data;
};

/* ===============================
   AGENDA SEMANAL
   GET /agenda/semanal
================================ */
export const obterAgendaSemanal = async ({ inicio, fim, id_medicos }) => {
  const res = await api.get("/agenda/semanal", {
    params: {
      inicio,
      fim,
      ...(id_medicos && { id_medicos }),
    },
  });

  return res.data;
};

/* ===============================
   CONSULTAS DE UM DIA
   GET /agenda/dia
================================ */
export const obterConsultasPorDia = async ({ data, id_medicos }) => {
  const res = await api.get("/agenda/dia", {
    params: {
      data,
      ...(id_medicos && { id_medicos }),
    },
  });

  return res.data;
};

/* ===============================
   VERIFICAR DIA BLOQUEADO
   GET /agenda/dia-bloqueado
================================ */
export const verificarDiaBloqueado = async ({ data, id_medicos }) => {
  const res = await api.get("/agenda/dia-bloqueado", {
    params: {
      data,
      ...(id_medicos && { id_medicos }),
    },
  });

  return res.data;
};

/* ===============================
   HORÁRIOS PONTUAIS DO DIA
   GET /agenda/horarios-pontuais
================================ */
export const obterHorariosPontuais = async ({ data, id_medicos }) => {
  const res = await api.get("/agenda/horarios-pontuais", {
    params: {
      data,
      ...(id_medicos && { id_medicos }),
    },
  });

  return res.data;
};
