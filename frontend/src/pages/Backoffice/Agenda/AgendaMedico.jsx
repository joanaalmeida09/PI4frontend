import React, { useState, useEffect } from 'react';
import { FaChevronDown } from 'react-icons/fa';
import "../../../styles/agendaMedico.css";
import { obterMatrizCalendario } from "../../../utils/CalendarioUtils";
import { CORES_MEDICOS, corDoMedico } from "../../../utils/coresMedicos";

//NOVOS IMPORTS PARA O SELETOR DE DATA (GRELHA DE MESES)
import DatePicker, { registerLocale } from "react-datepicker";
import pt from "date-fns/locale/pt";
import "react-datepicker/dist/react-datepicker.css";

// Configura o idioma para Português
registerLocale("pt", pt);

// SERVICES
import {
  obterAgendaMensal,
  obterConsultasPorDia,
} from "../../../services/agendaService";

import { cancelarConsulta } from "../../../services/consultasService"
import { criarHorarioPontual } from "../../../services/horariosPontuaisService";

import { listarMedicos } from "../../../services/medicosService";
import { criarConsulta } from "../../../services/consultasService";
import { listarTiposConsulta } from "../../../services/tipoConsultaService";
import { listarTiposMarcacao } from "../../../services/tipoMarcacaoService";
import { listarHorariosPontuais } from "../../../services/horariosPontuaisService";
import { pacientesService } from "../../../services/pacientesService";
import { listarDiasBloqueados, bloquearDia, desbloquearDia } from "../../../services/diasBloqueadosService";
import { listarGeneros } from "../../../services/generoService";
import { listarEstadosCivis } from "../../../services/estadocivilService";
import { listarSubsistemasSaude } from "../../../services/subsistemaService";
import { atualizarConsulta } from "../../../services/consultasService";

// Seletor de mês/ano igual ao do paciente
function SeletorMesAno({ ano, mes, onMesSelecionado, onAnoChange, aberto, aoFechar }) {
  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];
  if (!aberto) return null;
  return (
    <div className="seletor-mes-container" onClick={aoFechar}>
      <div className="menu-mes-ano" onClick={e => e.stopPropagation()}>
        <div className="menu-header">
          <button className="btn-ano" onClick={() => ano > 2026 && onAnoChange(ano - 1)} disabled={ano <= 2026}>
            ◀
          </button>
          <span className="ano-atual">{ano}</span>
          <button className="btn-ano" onClick={() => onAnoChange(ano + 1)}>
            ▶
          </button>
        </div>
        <div className="meses-grid">
          {meses.map((nome, idx) => (
            <button
              key={nome}
              className={`mes-item${idx === mes ? " selecionado" : ""}`}
              onClick={() => { onMesSelecionado(idx); aoFechar(); }}
            >
              {nome}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* CALENDÁRIO Mensal  */

function CalendarioMensal({
  dataSelecionada,
  agendaMensal = [],
  aoSelecionarData,
  diasBloqueados = [],
  setDiaBloqueadoSelecionado,
  setMostrarModalDesbloquear,
  corDoMedico,
  medicoSelecionado
}) {
  /* =======================
     FERIADOS (PORTUGAL)
  ======================= */
  function calcularFeriadosMoveis(ano) {
    const a = ano % 19;
    const b = Math.floor(ano / 100);
    const c = ano % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;

    const pascoa = new Date(ano, mes - 1, dia);
    const sextaSanta = new Date(pascoa); sextaSanta.setDate(pascoa.getDate() - 2);
    const corpoDeus = new Date(pascoa); corpoDeus.setDate(pascoa.getDate() + 60);

    return [
      pascoa.toISOString().split("T")[0],
      sextaSanta.toISOString().split("T")[0],
      corpoDeus.toISOString().split("T")[0]
    ];
  }

  const ano = dataSelecionada.getFullYear();
  const mes = dataSelecionada.getMonth();

  const feriadosFixos = [
    `${ano}-01-01`,
    `${ano}-04-25`,
    `${ano}-05-01`,
    `${ano}-06-10`,
    `${ano}-08-15`,
    `${ano}-10-05`,
    `${ano}-12-01`,
    `${ano}-12-08`,
    `${ano}-12-25`,
  ];

  const feriados = [...feriadosFixos, ...calcularFeriadosMoveis(ano)];

  /* =======================
     DADOS DO CALENDÁRIO
  ======================= */
  const matriz = obterMatrizCalendario(ano, mes);

  const mapaDias = {};
  agendaMensal.forEach(d => {
    if (d.data) mapaDias[d.data] = d;
  });

  const mapaBloqueos = {};
  diasBloqueados.forEach(d => {
    if (d.data) mapaBloqueos[d.data] = d;
  });

  const obterCorOcupacao = (total) => {
    if (total === 0) return null;
    if (total <= 2) return "#4CAF50";
    if (total <= 5) return "#FFD54F";
    return "#EF5350";
  };

  const safeCorDoMedico = (id) =>
    typeof corDoMedico === "function" ? corDoMedico(id) : "#8B6E4E";

  const dataSelecionadaISO = dataSelecionada.toISOString().split("T")[0];

  /* =======================
     RENDER
  ======================= */
  return (
    <div className="calendario">
      <div className="calendario-semana">
        {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map(d => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="calendario-grelha">
        {matriz.map((data, idx) => {
          const iso = data.toISOString().split("T")[0];
          const isOutroMes = data.getMonth() !== mes;
          const bloqueio = mapaBloqueos[iso];
          const diaAgenda = mapaDias[iso];
          const medicosNoDia = diaAgenda?.medicos || [];
          const totalConsultas = diaAgenda?.consultas?.length || 0;
          const corOcupacao = obterCorOcupacao(totalConsultas);
          const isFeriado = feriados.includes(iso);
          const isSelecionado = iso === dataSelecionadaISO;

          return (
            <div
              key={idx}
              className={`dia
                ${isOutroMes ? "outro-mes" : ""}
                ${isSelecionado ? "selecionado" : ""}
                ${bloqueio ? "bloqueado" : ""}
              `}
              style={{
                cursor:
                  isOutroMes || isFeriado || (bloqueio && bloqueio.motivo === "Clínica Fechada")
                    ? "not-allowed"
                    : "pointer",
                opacity: isOutroMes ? 0.4 : 1,
                position: "relative"
              }}
              onClick={() => {
                if (isOutroMes || isFeriado || (bloqueio && bloqueio.motivo === "Clínica Fechada")) return;

                if (bloqueio) {
                  setDiaBloqueadoSelecionado(bloqueio);
                  setMostrarModalDesbloquear(true);
                } else {
                  aoSelecionarData(data);
                }
              }}
            >
              <span className="numero-dia">{data.getDate()}</span>

              {/* FERIADO */}
              {isFeriado && !isOutroMes && (
                <div className="etiqueta-feriado">Feriado</div>
              )}

              {/* CLÍNICA FECHADA */}
              {bloqueio?.motivo === "Clínica Fechada" && !isOutroMes && (
                <div className="etiqueta-clinica-fechada">
                  Clínica Fechada
                </div>
              )}

              {/* BARRA DE OCUPAÇÃO */}
              {!bloqueio && corOcupacao && !isOutroMes && !isFeriado && (
                <div
                  style={{
                    width: 25,
                    height: 5,
                    backgroundColor: corOcupacao,
                    borderRadius: 2,
                    margin: "4px auto"
                  }}
                />
              )}

              {/* MÉDICOS */}
              {!bloqueio && medicosNoDia.length > 0 && !isOutroMes && !isFeriado && (
                <div className="etiquetas-medicos">
                  {medicosNoDia.map(med => (
                    <div
                      key={med.id_medicos}
                      className="etiqueta-medico"
                      style={{ backgroundColor: safeCorDoMedico(med.id_medicos) }}
                    >
                      {med.nome_med}
                    </div>
                  ))}
                </div>
              )}

              {/* BLOQUEIO NORMAL */}
              {bloqueio &&
                bloqueio.motivo !== "Clínica Fechada" &&
                !isOutroMes &&
                !isFeriado && (
                  <div className="etiqueta-bloqueio">🔒</div>
                )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* CALENDÁRIO SEMANAL  */

function CalendarioSemanal({
  dataSelecionada,
  consultas = [],
  diasBloqueados = [],
  aoSelecionarData,
  corDoMedico,
  medicoSelecionado,
  vista
}) {
  /* =======================
     CALCULAR SEMANA (SEG–SEX)
  ======================= */
  const inicioSemana = new Date(dataSelecionada);
  const diaSemana = inicioSemana.getDay(); // 0 = domingo
  const diff = diaSemana === 0 ? -6 : 1 - diaSemana;
  inicioSemana.setDate(inicioSemana.getDate() + diff);

  const diasSemana = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(inicioSemana);
    d.setDate(inicioSemana.getDate() + i);
    return d;
  });

  /* =======================
     FERIADOS (simples) - calcula os feriados principais do ano
  ======================= */
  function calcularFeriadosMoveis(ano) {
    const a = ano % 19;
    const b = Math.floor(ano / 100);
    const c = ano % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;

    const pascoa = new Date(ano, mes - 1, dia);
    const sextaSanta = new Date(pascoa); sextaSanta.setDate(pascoa.getDate() - 2);
    const corpoDeus = new Date(pascoa); corpoDeus.setDate(pascoa.getDate() + 60);

    return [
      pascoa.toISOString().split("T")[0],
      sextaSanta.toISOString().split("T")[0],
      corpoDeus.toISOString().split("T")[0]
    ];
  }

  const anoAtual = dataSelecionada.getFullYear();
  const feriadosFixos = [
    `${anoAtual}-01-01`,
    `${anoAtual}-04-25`,
    `${anoAtual}-05-01`,
    `${anoAtual}-06-10`,
    `${anoAtual}-08-15`,
    `${anoAtual}-10-05`,
    `${anoAtual}-12-01`,
    `${anoAtual}-12-08`,
    `${anoAtual}-12-25`,
  ];
  const feriados = [...feriadosFixos, ...calcularFeriadosMoveis(anoAtual)];

  /* =======================
     NAVEGAÇÃO DE SEMANA
  ======================= */
  const handlePrevWeek = () => {
    const novo = new Date(dataSelecionada);
    novo.setDate(novo.getDate() - 7);
    aoSelecionarData(novo);
  };
  const handleNextWeek = () => {
    const novo = new Date(dataSelecionada);
    novo.setDate(novo.getDate() + 7);
    aoSelecionarData(novo);
  };

  /* =======================
     MAPA DE BLOQUEIOS
  ======================= */
  const mapaBloqueos = {};
  diasBloqueados.forEach(d => {
    if (d?.data) mapaBloqueos[d.data] = d;
  });

  /* =======================
     HORAS (09:30 → 19:00, 15min)
  ======================= */
  const horas = [];
  let h = 9, m = 30;

  while (h < 19 || (h === 19 && m === 0)) {
    horas.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    m += 15;
    if (m === 60) { h++; m = 0; }
  }

  /* =======================
     CORES / UTIL
  ======================= */
  const safeCorDoMedico = (id) =>
    typeof corDoMedico === "function" ? corDoMedico(id) : "#8B6E4E";

  const obterCorOcupacao = (total) => {
    if (!total || total === 0) return null;
    if (total <= 2) return "#4CAF50"; // baixa
    if (total <= 5) return "#FFD54F"; // média
    return "#EF5350"; // alto
  };

  const dataSelecionadaISO = dataSelecionada.toISOString().split("T")[0];

  /* =======================
     RENDER
  ======================= */
  return (
    <div className="semanalagenda-container">

      {/* CABEÇALHO */}
      <div className="semanalagenda-cabecalho-wrapper">
        <div className="semanalagenda-grid-base semanalagenda-cabecalho">
          <div className="semanalagenda-col-hora-topo">HORA</div>
          <div className="semanalagenda-col-seta-inter">
            <button type="button" className="semanalagenda-seta-inline" onClick={handlePrevWeek}>‹</button>
          </div>

          {diasSemana.map(dia => {
            const iso = dia.toISOString().split("T")[0];
            const bloqueio = mapaBloqueos[iso];
            const isBloqueadoClinica = bloqueio && bloqueio.motivo === "Clínica Fechada";
            const totalConsultasDia = consultas.filter(c => c.data_consulta === iso).length;
            const corOcupacao = obterCorOcupacao(totalConsultasDia);
            const isFeriado = feriados.includes(iso);
            const isBloqueadoVisual = isBloqueadoClinica || isFeriado;
            const isSelecionado = iso === dataSelecionadaISO;

            return (
              <div
                key={iso}
                className={`semanalagenda-col-dia ${isSelecionado ? "selecionado" : ""} ${isBloqueadoClinica ? "bloqueado" : ""}`}
                onClick={() => {
                  if (isBloqueadoVisual) return;
                  aoSelecionarData(new Date(dia));
                }}
                style={{
                  cursor: isBloqueadoVisual ? "not-allowed" : "pointer",
                  backgroundColor: isBloqueadoVisual ? "#f5f5f5" : (isSelecionado ? "#f0f0f0" : "transparent"),
                  borderRadius: "6px",
                  opacity: isBloqueadoVisual ? 0.6 : 1
                }}
              >
                <span className="semanalagenda-txt-dia">
                  {dia.toLocaleDateString("pt-PT", { weekday: "long" })}
                </span>
                <strong className="semanalagenda-num-dia">
                  {dia.getDate()}
                </strong>
                {/* pequena barra de ocupação abaixo do número (mostra apenas se houver cor) */}
                {corOcupacao && !isBloqueadoClinica && (
                  <div className="semanal-ocupacao-bar" style={{ backgroundColor: corOcupacao }} />
                )}
                {isBloqueadoClinica && (
                  <div style={{ fontSize: '10px', color: '#d32f2f', fontWeight: 'bold' }}>Fechada</div>
                )}
                {isFeriado && !isBloqueadoClinica && (
                  <div className="etiqueta-feriado-header">Feriado</div>
                )}
              </div>
            );
          })}

          <div className="semanalagenda-col-seta-inter">
            <button type="button" className="semanalagenda-seta-inline" onClick={handleNextWeek}>›</button>
          </div>
        </div>
      </div>

      {/* CORPO (APENAS VISUAL) */}
      <div className="semanalagenda-corpo-scroll">
        {horas.map(hora => (
          <div key={hora} className="semanalagenda-grid-base semanalagenda-linha">
            <div className="semanalagenda-celula-hora">{hora}</div>
            <div className="semanalagenda-celula-vazia"></div>

            {diasSemana.map(dia => {
              const iso = dia.toISOString().split("T")[0];
              const bloqueio = mapaBloqueos[iso];
              const isBloqueadoClinica = bloqueio && bloqueio.motivo === "Clínica Fechada";
              const isFeriado = feriados.includes(iso);
              const isBloqueadoVisual = isBloqueadoClinica || isFeriado;

              const consultasNoHorario = consultas.filter(
                c =>
                  c.data_consulta === iso &&
                  c.horario_inicio?.substring(0, 5) === hora
              );

              return (
                <div
                  key={`${iso}-${hora}`}
                  className="semanalagenda-celula-dia"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                    padding: "2px",
                    cursor: isBloqueadoVisual ? "not-allowed" : "default",
                    opacity: isBloqueadoVisual ? 0.4 : 1,
                    backgroundColor: isBloqueadoVisual ? "#f5f5f5" : "transparent"
                  }}
                >
                  {consultasNoHorario.map((c, idx) => (
                    <div
                      key={c.id_consultas || idx}
                      className="semanalagenda-bloco-consulta"
                      style={{
                        backgroundColor: safeCorDoMedico(c.id_medicos)
                      }}
                    >
                      <strong className="semanalagenda-paciente-nome">
                        {c.Medico?.nome_med || "Médico"}
                      </strong>
                    </div>
                  ))}
                </div>
              );
            })}

            <div className="semanalagenda-celula-vazia"></div>
          </div>
        ))}
      </div>
    </div>
  );
}



/* COMPONENTE DE LEGENDA DE OCUPAÇÃO */
function LegendaOcupacao() {
  return (
    <div style={{
      display: 'flex',
      gap: '20px',
      marginTop: '20px',
      padding: '10px',
      borderTop: '1px solid #eee',
      justifyContent: 'flex-start',
      alignItems: 'center'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: '30px', height: '8px', backgroundColor: '#4CAF50', borderRadius: '4px' }}></div>
        <span style={{ fontSize: '14px', color: '#555', fontWeight: '500' }}>Baixa Ocupação</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: '30px', height: '8px', backgroundColor: '#FFD54F', borderRadius: '4px' }}></div>
        <span style={{ fontSize: '14px', color: '#555', fontWeight: '500' }}>Média Ocupação</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: '30px', height: '8px', backgroundColor: '#EF5350', borderRadius: '4px' }}></div>
        <span style={{ fontSize: '14px', color: '#555', fontWeight: '500' }}>Cheio</span>
      </div>
    </div>
  );
}

/* MODAL AGENDAR CONSULTA - VERSÃO COMPLETA COM BOTÃO CRIAR PACIENTE */
function ModalAgendarConsulta({ dataSelecionada, medicos, aoFechar, aoGuardar, aoAbrirCriarPaciente }) {
  const [form, setForm] = useState({
    id_perfis: "",
    id_medicos: "",
    id_tipo_marcacao: "",
    id_tipo_consultas: "",
    horario_inicio: "",
    horario_fim: "",
    data_consulta: dataSelecionada ? dataSelecionada.toISOString().split("T")[0] : "",
    observacoes: "",
  });

  const [tiposMarcacao, setTiposMarcacao] = useState([]);
  const [tiposConsulta, setTiposConsulta] = useState([]);
  const [horariosDisponiveis, setHorariosDisponiveis] = useState([]);
  const [horasFim, setHorasFim] = useState([]);
  const [queryPaciente, setQueryPaciente] = useState("");
  const [sugestoesPacientes, setSugestoesPacientes] = useState([]);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [mostrarModalCriarPaciente, setMostrarModalCriarPaciente] = useState(false);

  const gerarSlots = (inicio, fim, intervalo = 15) => {
    if (!inicio || !fim) return [];
    const slots = [];
    try {
      let [h, m] = inicio.split(":").map(Number);
      const [hf, mf] = fim.split(":").map(Number);
      while (h < hf || (h === hf && m < mf)) {
        slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
        m += intervalo;
        if (m >= 60) { h++; m = 0; }
      }
    } catch (e) { return []; }
    return slots;
  };

  useEffect(() => {
    if (typeof listarTiposMarcacao === "function") {
      listarTiposMarcacao()
        .then((res) => {
          const dados = Array.isArray(res) ? res : (res.tipos || res.data || []);
          setTiposMarcacao(dados);
        })
        .catch(() => setTiposMarcacao([]));
    }
    if (typeof listarTiposConsulta === "function") {
      listarTiposConsulta()
        .then((res) => {
          const dados = Array.isArray(res) ? res : (res.tipos || res.data || []);
          setTiposConsulta(dados);
        })
        .catch(() => setTiposConsulta([]));
    }
  }, []);



  useEffect(() => {
    if (!form.id_medicos) return;

    const horarioBase = gerarSlots("09:30", "18:15", 15);

    listarHorariosPontuais(form.id_medicos)
      .then((horarios) => {
        if (!horarios || horarios.length === 0) {
          setHorariosDisponiveis(horarioBase);
        } else {
          const slotsPontuais = horarios.flatMap(h =>
            gerarSlots(h.horario_inicio, h.horario_fim, 15)
          );

          const todosSlots = [
            ...new Set([...horarioBase, ...slotsPontuais])
          ].sort();

          setHorariosDisponiveis(todosSlots);
        }
      })
      .catch(() => setHorariosDisponiveis(horarioBase));
  }, [form.id_medicos]);

  useEffect(() => {
    if (queryPaciente.length < 2) {
      setSugestoesPacientes([]);
      return;
    }
    const delayDebounceFn = setTimeout(() => {
      pacientesService.pesquisar(queryPaciente)
        .then((res) => {
          setSugestoesPacientes(Array.isArray(res) ? res : []);
        })
        .catch(() => setSugestoesPacientes([]));
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [queryPaciente]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(prev => {
      const novoForm = { ...prev, [name]: value };

      const tipoSelecionado = tiposConsulta.find(
        t => String(t.id_tipo_consultas) === String(novoForm.id_tipo_consultas)
      );

      // Só calcula se já houver tipo + hora início
      if (tipoSelecionado && novoForm.horario_inicio) {
        const duracao = Number(tipoSelecionado.duracao) || 30;

        const [h, m] = novoForm.horario_inicio.split(":").map(Number);

        const dataAux = new Date();
        dataAux.setHours(h, m, 0, 0);
        dataAux.setMinutes(dataAux.getMinutes() + duracao);

        let horaFimAuto = `${String(dataAux.getHours()).padStart(2, "0")}:${String(
          dataAux.getMinutes()
        ).padStart(2, "0")}`;

        const HORA_FECHO = "18:15";

        if (horaFimAuto > HORA_FECHO) {
          horaFimAuto = HORA_FECHO;
        }

        // opções de fim de 15 em 15 minutos
        const opcoesFim = gerarSlots(
          novoForm.horario_inicio,
          "18:15",
          15
        ).filter(h => h <= HORA_FECHO);

        setHorasFim(opcoesFim);
        novoForm.horario_fim = horaFimAuto;
      }

      return novoForm;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    const dadosParaEnviar = {
      ...form,
      observacoes: !form.id_perfis
        ? `[PACIENTE NOVO: ${queryPaciente.toUpperCase()}] ${form.observacoes}`.trim()
        : form.observacoes
    };
    if (!form.id_perfis && !queryPaciente.trim()) {
      setErro("Erro: Por favor, indique o nome do paciente.");
      return;
    }
    setCarregando(true);
    try {
      if (!dadosParaEnviar.id_perfis) dadosParaEnviar.id_perfis = null;
      await aoGuardar(dadosParaEnviar);
      aoFechar();
    } catch (err) {
      setErro("Erro ao guardar consulta.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1000 }}>
      <div className="modal modal-detalhes-consulta-grande">
        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Agendar Consulta</h3>

          {/* BOTÃO CRIAR PACIENTE */}
          <button
            type="button"
            className="btn-criar-paciente"
            onClick={aoAbrirCriarPaciente}
            style={{
              backgroundColor: '#b09677', color: 'white', border: 'none',
              padding: '8px 15px', borderRadius: '8px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold'
            }}
          >
            <span style={{ fontSize: '20px' }}>+</span> Criar Paciente
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-conteudo">
          {erro && <p style={{ color: "red", gridColumn: "1/-1", fontWeight: "bold", margin: "10px 0" }}>{erro}</p>}

          {/* NOVA ORDEM DOS CAMPOS */}
          <div className="coluna-unica">
            {/* Paciente */}
            <label>Paciente</label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="Pesquisar ou escrever nome..."
                value={queryPaciente}
                onChange={(e) => {
                  setQueryPaciente(e.target.value);
                  setMostrarSugestoes(true);
                  setForm(prev => ({ ...prev, id_perfis: "" }));
                }}
                autoComplete="off"
                required
              />
              {mostrarSugestoes && (
                <ul className="lista-sugestoes-input" style={{
                  position: 'absolute', width: '100%', background: 'white',
                  border: '1px solid #ccc', zIndex: 2000, padding: 0, listStyle: 'none',
                  maxHeight: '180px', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}>
                  {sugestoesPacientes.length > 0 ? (
                    sugestoesPacientes.map(p => (
                      <li key={p.id_perfis}
                        style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                        onClick={() => {
                          setForm(prev => ({ ...prev, id_perfis: p.id_perfis }));
                          setQueryPaciente(p.nome);
                          setMostrarSugestoes(false);
                        }}>
                        {p.nome}
                      </li>
                    ))
                  ) : (
                    queryPaciente.length > 2 && (
                      <li style={{ padding: '10px', cursor: 'pointer', color: '#888', fontStyle: 'italic' }}
                        onClick={() => {
                          setMostrarModalCriarPaciente(true);
                          setMostrarSugestoes(false);
                        }}>
                        Não existe paciente criado com este nome. Clique em criar paciente para criar novo paciente.
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>

            {/* Médico */}
            <label>Médico/a</label>
            <select name="id_medicos" value={form.id_medicos} onChange={handleChange} required>
              <option value="">Escolha um médico...</option>
              {medicos?.map(m => (
                <option key={m.id_medicos} value={m.id_medicos}>{m.nome_med}</option>
              ))}
            </select>

            {/* Data */}
            <label>Data</label>
            <div className="custom-datepicker-wrapper">
              <DatePicker
                selected={form.data_consulta ? new Date(form.data_consulta) : null}
                onChange={(date) => {
                  if (date) {
                    const ano = date.getFullYear();
                    const mes = String(date.getMonth() + 1).padStart(2, '0');
                    const dia = String(date.getDate()).padStart(2, '0');
                    const dataFormatada = `${ano}-${mes}-${dia}`;
                    handleChange({ target: { name: 'data_consulta', value: dataFormatada } });
                  }
                }}
                dateFormat="dd/MM/yyyy"
                locale="pt"
                placeholderText="Selecione a data"
                autoComplete="off"
                showMonthDropdown
                showYearDropdown
                dropdownMode="select"
                className="input-datepicker-estilizado"
                required
              />
            </div>

            {/* Tipo de Consulta */}
            <label>Tipo de Consulta</label>
            <select name="id_tipo_consultas" value={form.id_tipo_consultas} onChange={handleChange} required>
              <option value="">Escolha a especialidade...</option>
              {tiposConsulta.map(t => (
                <option key={t.id_tipo_consultas} value={t.id_tipo_consultas}>
                  {t.designacao} ({t.duracao} min)
                </option>
              ))}
            </select>

            {/* Início e Fim */}
            <div style={{ display: "flex", gap: "10px" }}>
              <div style={{ flex: 1 }}>
                <label>Início</label>
                <select name="horario_inicio" value={form.horario_inicio} onChange={handleChange} required>
                  <option value="">--:--</option>
                  {horariosDisponiveis.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label>Fim</label>
                <select name="horario_fim" value={form.horario_fim} onChange={handleChange} required>
                  <option value="">--:--</option>
                  {horasFim.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>

            {/* Tipo de Marcação */}
            <label>Tipo de Marcação</label>
            <select name="id_tipo_marcacao" value={form.id_tipo_marcacao} onChange={handleChange} required>
              <option value="">Escolha o tipo de marcação...</option>
              {tiposMarcacao?.map(t => (
                <option key={t.id_tipo_marcacao} value={t.id_tipo_marcacao}>{t.designacao}</option>
              ))}
            </select>

            {/* Observações */}
            <label>Observações</label>
            <textarea
              name="observacoes"
              placeholder="Escreva aqui algo..."
              value={form.observacoes}
              onChange={handleChange}
              rows="3"
              style={{ width: '100%', borderRadius: '8px', border: '1px solid #ccc', padding: '8px' }}
            />
          </div>

          {/* AÇÕES DO MODAL */}
          <div className="modal-acoes" style={{ gridColumn: "1/-1", display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
            <button type="button" className="btn-cancelar" onClick={aoFechar}>Cancelar</button>
            <button type="submit" className="btn-guardar" disabled={carregando} style={{ backgroundColor: '#b09677', color: 'white', fontWeight: 'bold' }}>
              {carregando ? "A processar..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ModalDetalhesConsulta({ consulta, aoFechar, aoAtualizar }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({ ...consulta });
  useEffect(() => {
    if (consulta) {
      setForm({ ...consulta });
      setEditando(false);
    }
  }, [consulta]);

  if (!consulta) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="modal-overlay">
      <div className="modal modal-detalhes-consulta-grande">
        <div className="modal-header">
          <h3>{editando ? "Editar Consulta" : "Informação da consulta"}</h3>
          <div className="botoes-detalhesconsulta">
            {!editando ? (
              <>
                <button
                  type="button"
                  className="btn-editar"
                  onClick={() => setEditando(true)}
                >
                  + Editar Consulta
                </button>
                <button
                  type="button"
                  className="btn-cancelardetalhes"
                  onClick={async () => {
                    const confirmar = window.confirm(
                      "Tem a certeza que deseja cancelar esta consulta?"
                    );

                    if (!confirmar) return;

                    try {
                      await cancelarConsulta(consulta.id_consultas);

                      alert("Consulta cancelada com sucesso");

                      aoFechar();
                    } catch (err) {
                      console.error("Erro ao cancelar consulta:", err);
                      alert(
                        err?.response?.data?.message ||
                        "Erro ao cancelar a consulta"
                      );
                    }
                  }}
                >
                  + Cancelar Consulta
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-guardar"
                onClick={() => aoAtualizar(form)}
              >
                Gravar Alterações
              </button>
            )}
          </div>
        </div>

        <div className="modal-conteudo">
          <div className="coluna-esquerda">
            <label>Data</label>
            <input
              type="date"
              name="data_consulta"
              value={form.data_consulta || ""}
              onChange={handleChange}
              disabled={!editando}
            />

            <label>Hora Início</label>
            <input
              name="horario_inicio"
              value={form.horario_inicio || ""}
              onChange={handleChange}
              disabled={!editando}
            />

            <label>Hora Fim</label>
            <input
              name="horario_fim"
              value={form.horario_fim || ""}
              onChange={handleChange}
              disabled={!editando}
            />

            <label>Médico/a</label>
            <input value={consulta.Medico?.nome_med ?? "—"} disabled />

            <label>Paciente</label>
            <input value={consulta.Perfi?.nome ?? "—"} disabled />
          </div>

          <div className="coluna-direita">
            <label>Observações</label>
            <textarea
              name="observacoes"
              value={form.observacoes ?? ""}
              onChange={handleChange}
              disabled={!editando}
            />
          </div>
        </div>

        <div className="modal-acoes">
          <button
            className="btn-cancelar"
            onClick={editando ? () => setEditando(false) : aoFechar}
          >
            {editando ? "Descartar" : "Fechar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalCriarPaciente({ aoFechar, aoGuardar }) {
  const [form, setForm] = useState({
    nome: "",
    email: "",
    data_nasc: "",
    n_utente: "",
    nif: "",
    contacto_tel: "",
    profissao: "",
    morada: "",
    cod_postal: "",

    id_generos: "",
    id_estados_civis: "",
    id_subsistemas_saude: ""
  });
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const [generos, setGeneros] = useState([]);
  const [estadosCivis, setEstadosCivis] = useState([]);
  const [subsistemas, setSubsistemas] = useState([]);

  useEffect(() => {
    listarGeneros()
      .then(res => setGeneros(res.generos ?? []))
      .catch(() => setGeneros([]));

    listarEstadosCivis()
      .then(res => {
        if (Array.isArray(res)) setEstadosCivis(res);
        else if (res?.data) setEstadosCivis(res.data);
        else setEstadosCivis([]);
      })
      .catch(() => setEstadosCivis([]));

    listarSubsistemasSaude()
      .then(res => {
        if (Array.isArray(res)) setSubsistemas(res);
        else if (res?.data) setSubsistemas(res.data);
        else setSubsistemas([]);
      })
      .catch(() => setSubsistemas([]));
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      await aoGuardar(form);
    } catch (err) {
      setErro(
        err.response?.data?.message ||
        "Erro ao criar paciente"
      );
      setCarregando(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-criar-paciente">
        <h3>Criar Paciente</h3>

        {erro && <div className="modal-erro">{erro}</div>}

        <form onSubmit={handleSubmit}>
          <label>Nome Completo</label>
          <input name="nome" onChange={handleChange} required />

          <label>Data de Nascimento</label>
          <input type="date" name="data_nasc" onChange={handleChange} />

          <label>Nº Utente</label>
          <input name="n_utente" onChange={handleChange} />

          <label>Género</label>
          <select name="id_generos" value={form.id_generos} onChange={handleChange}>
            <option value="">Selecionar</option>
            {generos.map(g => (
              <option key={g.id_generos} value={g.id_generos}>
                {g.designacao}
              </option>
            ))}
          </select>

          <label>Estado Civil</label>
          <select
            name="id_estados_civis"
            value={form.id_estados_civis}
            onChange={handleChange}
          >
            <option value="">Selecionar</option>
            {estadosCivis.map(e => (
              <option key={e.id_estados_civis} value={e.id_estados_civis}>
                {e.designacao}
              </option>
            ))}
          </select>

          <label>Profissão</label>
          <input name="profissao" onChange={handleChange} />

          <label>NIF</label>
          <input name="nif" onChange={handleChange} />

          <label>Telefone</label>
          <input name="contacto_tel" onChange={handleChange} />

          <label>Email</label>
          <input name="email" type="email" onChange={handleChange} />

          <label>Endereço</label>
          <input name="morada" onChange={handleChange} />

          <label>Código Postal</label>
          <input name="cod_postal" onChange={handleChange} />

          <label>Subsistema de Saúde</label>
          <select
            name="id_subsistemas_saude"
            value={form.id_subsistemas_saude}
            onChange={handleChange}
          >
            <option value="">Selecionar</option>
            {subsistemas.map(s => (
              <option key={s.id_subsistemas_saude} value={s.id_subsistemas_saude}>
                {s.designacao}
              </option>
            ))}
          </select>

          <div className="modal-acoes">
            <button
              type="button"
              className="btn-cancelar"
              onClick={aoFechar}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-guardar">
              {carregando ? "A guardar..." : "Guardar"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

function ModalBloquearDia({ aoFechar, diasBloqueados, onBloquear, onDesbloquear }) {
  const [dataSelecionada, setDataSelecionada] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const isBloqueado = diasBloqueados.some(d => d.data === dataSelecionada?.toISOString().split("T")[0] && d.motivo === "Clínica Fechada");

  const handleBloquear = async () => {
    if (!dataSelecionada) return;
    setCarregando(true);
    try {
      await onBloquear(dataSelecionada.toISOString().split("T")[0]);
      alert("Dia bloqueado com sucesso!");
      aoFechar();
    } catch (err) {
      alert("Erro ao bloquear dia.");
    } finally {
      setCarregando(false);
    }
  };

  const handleDesbloquear = async () => {
    if (!dataSelecionada) return;
    setCarregando(true);
    try {
      await onDesbloquear(dataSelecionada.toISOString().split("T")[0]);
      alert("Dia desbloqueado com sucesso!");
      aoFechar();
    } catch (err) {
      alert("Erro ao desbloquear dia.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="modal" style={{ width: '400px', padding: '20px', borderRadius: '10px', background: 'white', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>Bloquear/Desbloquear Dia</h3>
        <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <label style={{ marginBottom: '10px', fontWeight: 'bold' }}>Selecione a Data</label>
          <DatePicker
            selected={dataSelecionada}
            onChange={setDataSelecionada}
            dateFormat="dd/MM/yyyy"
            locale="pt"
            placeholderText="Selecione uma data"
            className="input-datepicker-estilizado"
          />
        </div>
        <div className="modal-acoes" style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
          <button type="button" className="btn-cancelar" onClick={aoFechar}>Fechar</button>
          {isBloqueado ? (
            <button type="button" className="btn-guardar" onClick={handleDesbloquear} disabled={carregando} style={{ backgroundColor: '#ff9800' }}>
              {carregando ? "Processando..." : "Desbloquear Dia"}
            </button>
          ) : (
            <button type="button" className="btn-guardar" onClick={handleBloquear} disabled={carregando || !dataSelecionada} style={{ backgroundColor: '#b09677', color: 'white' }}>
              {carregando ? "Processando..." : "Bloquear Dia"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/*PÁGINA PRINCIPAL*/
export default function AgendaMedico() {
  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [vista, setVista] = useState("mensal");
  const [consultasMes, setConsultasMes] = useState([]);
  const [agendaMensal, setAgendaMensal] = useState([]);
  const [consultas, setConsultas] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [medicoSelecionado, setMedicoSelecionado] = useState("todos");
  const [diasBloqueados, setDiasBloqueados] = useState([]);
  const [mostrarModalCriarPaciente, setMostrarModalCriarPaciente] = useState(false);
  const [mostrarModalDesbloquear, setMostrarModalDesbloquear] = useState(false);
  const [diaBloqueadoSelecionado, setDiaBloqueadoSelecionado] = useState(null);
  // 🔹 CONSULTAS DA SEMANA (CALENDÁRIO SEMANAL)
  const [consultasSemana, setConsultasSemana] = useState([]);

  // Função para obter consultas por período (semana)
  const obterConsultasPorPeriodo = async (params) => {
    // Assume que há uma função ou API para isso; se não, adapta conforme o backend
    // Por exemplo, se for uma extensão de obterConsultasPorDia, mas para múltiplos dias.
    // Como não está definida, vou simular ou usar uma lista vazia por agora.
    // Você pode implementar no backend ou usar múltiplas chamadas.
    try {
      const inicio = new Date(params.data_inicio);
      const fim = new Date(params.data_fim);
      const consultasList = [];
      for (let d = new Date(inicio); d <= fim; d.setDate(d.getDate() + 1)) {
        const dataStr = d.toISOString().split("T")[0];
        const res = await obterConsultasPorDia({ data: dataStr, ...(params.id_medicos && { id_medicos: params.id_medicos }) });
        consultasList.push(...(res || []));
      }
      return consultasList;
    } catch (err) {
      console.error("Erro ao carregar consultas por período", err);
      return [];
    }
  };

  useEffect(() => {
    async function carregarConsultasSemana() {
      try {
        const inicioSemana = new Date(dataSelecionada);
        const diaSemana = inicioSemana.getDay();
        const diff = diaSemana === 0 ? -6 : 1 - diaSemana;
        inicioSemana.setDate(inicioSemana.getDate() + diff);

        const fimSemana = new Date(inicioSemana);
        fimSemana.setDate(inicioSemana.getDate() + 4);

        const res = await obterConsultasPorPeriodo({
          data_inicio: inicioSemana.toISOString().split("T")[0],
          data_fim: fimSemana.toISOString().split("T")[0],
          ...(medicoSelecionado !== "todos" && { id_medicos: medicoSelecionado })
        });

        setConsultasSemana(res || []);
      } catch (err) {
        console.error("Erro ao carregar consultas da semana", err);
        setConsultasSemana([]);
      }
    }

    if (vista === "semanal") {
      carregarConsultasSemana();
    }
  }, [dataSelecionada, medicoSelecionado, vista]);

  const [mostrarModalAgendar, setMostrarModalAgendar] = useState(false);
  const [mostrarModalBloquear, setMostrarModalBloquear] = useState(false);
  const [mostrarModalHorarioPontual, setMostrarModalHorarioPontual] = useState(false);

  const [consultaSelecionada, setConsultaSelecionada] = useState(null);
  const [mostrarModalDetalhes, setMostrarModalDetalhes] = useState(false);
  const [consultasPorDiaMapa, setConsultasPorDiaMapa] = useState({});

  useEffect(() => {
    console.log("DEBUG → mostrarModalCriarPaciente:", mostrarModalCriarPaciente);
  }, [mostrarModalCriarPaciente]);

  useEffect(() => {
    listarMedicos().then(setMedicos).catch(() => setMedicos([]));

    // Carregar dias bloqueados
    listarDiasBloqueados()
      .then(setDiasBloqueados)
      .catch(() => setDiasBloqueados([]));
  }, []);

  // É AQUI QUE SE CARREGA AS EITQUETAS DO CALENDÁRIO MENSAL
  useEffect(() => {
    async function carregarAgendaMensal() {
      try {
        const ano = dataSelecionada.getFullYear();
        const mes = dataSelecionada.getMonth() + 1;

        const payload = {
          ano,
          mes,
          id_medicos: medicoSelecionado !== "todos" ? medicoSelecionado : undefined,
        };

        console.log("📤 PAYLOAD ENVIADO PARA obterAgendaMensal:", payload);

        const res = await obterAgendaMensal(payload);

        console.log("📥 RESPOSTA obterAgendaMensal:", res);

        const mapa = {};
        (res || []).forEach(dia => {
          mapa[dia.data] = dia.consultas || [];
        });

        setConsultasPorDiaMapa(mapa);
        setAgendaMensal(res || []);

      } catch (err) {
        console.error("❌ ERRO obterAgendaMensal (frontend):", {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
        });

        setAgendaMensal([]);
        setConsultasPorDiaMapa({});
      }
    }

    carregarAgendaMensal();
  }, [dataSelecionada, medicoSelecionado]);

  //Carrega os dados da vista semanal sempre que a data, médico ou vista mudar


  // 🔹 CONSULTAS DO DIA (PAINEL LATERAL) - Sempre do dia selecionado
  useEffect(() => {
    async function carregarConsultasDoDia() {
      try {
        const data = dataSelecionada.toISOString().split("T")[0];

        const res = await obterConsultasPorDia({
          data,
          ...(medicoSelecionado !== "todos" && { id_medicos: medicoSelecionado })
        });

        setConsultas(res || []);
      } catch (err) {
        console.error("Erro ao carregar consultas do dia:", err);
        setConsultas([]);
      }
    }

    carregarConsultasDoDia();
  }, [dataSelecionada, medicoSelecionado]);

  const [mostrarSeletorMes, setMostrarSeletorMes] = useState(false);
  const [anoTemp, setAnoTemp] = useState(dataSelecionada.getFullYear());

  // Lógica para mostrar botão só na vista da Silvia
  const idSilvia = "4";
  const podeBloquear = medicoSelecionado !== "todos" && String(medicoSelecionado) === idSilvia;

  return (
    <div className="agenda-page">
      <div className="agenda-wrapper">
        <div className="agenda-header">
          <div className="agenda-titulo">
            <h1>Agenda</h1>

            <button
              className="agenda-mes"
              onClick={e => {
                e.stopPropagation();
                setAnoTemp(dataSelecionada.getFullYear());
                setMostrarSeletorMes(!mostrarSeletorMes);
              }}
            >
              {dataSelecionada.toLocaleDateString("pt-PT", {
                month: "long",
                year: "numeric",
              })}
              <FaChevronDown className="seta-mes" />
            </button>

            <SeletorMesAno
              ano={anoTemp}
              mes={dataSelecionada.getFullYear() === anoTemp ? dataSelecionada.getMonth() : null}
              onMesSelecionado={idx => {
                setDataSelecionada(new Date(anoTemp, idx, 1));
                setMostrarSeletorMes(false);
              }}
              onAnoChange={novoAno => setAnoTemp(novoAno)}
              aberto={mostrarSeletorMes}
              aoFechar={() => setMostrarSeletorMes(false)}
            />
          </div>

          <div className="agenda-acoes">
            <div className="toggle-vista">
              <button
                className={vista === "semanal" ? "ativo" : ""}
                onClick={() => setVista("semanal")}
              >
                semanal
              </button>
              <button
                className={vista === "mensal" ? "ativo" : ""}
                onClick={() => setVista("mensal")}
              >
                mensal
              </button>
            </div>

            <select
              className="filtro-medicos-dropdown"
              value={medicoSelecionado}
              onChange={(e) => setMedicoSelecionado(e.target.value)}
            >
              <option value="todos">Todos os Médicos</option>
              {medicos.map((m) => (
                <option key={m.id_medicos} value={m.id_medicos}>
                  {m.nome_med}
                </option>
              ))}
            </select>

            <button
              className="btn-agendar"
              onClick={() => setMostrarModalAgendar(true)}
            >
              + Agendar Consulta
            </button>
          </div>
        </div>

        <div className="agenda-layout">
          <div className="agenda-calendario">
            {vista === "mensal" && (
              <CalendarioMensal
                dataSelecionada={dataSelecionada}
                agendaMensal={agendaMensal}
                consultasPorDiaMapa={consultasPorDiaMapa}
                aoSelecionarData={setDataSelecionada}
                diasBloqueados={diasBloqueados}
                setDiaBloqueadoSelecionado={setDiaBloqueadoSelecionado}
                setMostrarModalDesbloquear={setMostrarModalDesbloquear}
                corDoMedico={corDoMedico}
                medicoSelecionado={medicoSelecionado}
              />
            )}

            {vista === "semanal" && (
              <CalendarioSemanal
                dataSelecionada={dataSelecionada}
                consultas={consultasSemana}  // Passar consultas da semana
                diasBloqueados={diasBloqueados}
                aoSelecionarData={setDataSelecionada}
                setDiaBloqueadoSelecionado={setDiaBloqueadoSelecionado}
                setMostrarModalDesbloquear={setMostrarModalDesbloquear}
                corDoMedico={corDoMedico}
                medicoSelecionado={medicoSelecionado}
                vista={vista}
              />
            )}

            {/* LEGENDA DE OCUPAÇÃO */}
            <LegendaOcupacao />
          </div>

          <aside className="painel-consultas">
            <h3>Consultas</h3>
            <span className="data-consultas">
              {dataSelecionada.toLocaleDateString("pt-PT")}
            </span>

            {/* Botão Bloquear Dia só para Silvia */}
            {podeBloquear && (
              <button
                className="btn-bloquear-dia"
                onClick={() => setMostrarModalBloquear(true)}
                style={{
                  marginBottom: '10px',
                  backgroundColor: '#b09677',
                  color: 'white',
                  border: 'none',
                  padding: '8px 15px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Bloquear/Desbloquear Dia
              </button>
            )}

            {/* Placeholder para manter o layout alinhado quando os botões não existem */}
            <div className="painel-consultas-placeholder"></div>

            {consultas.length === 0 && (
              <p className="sem-consultas">
                Sem consultas para visualizar
              </p>
            )}

            {consultas.map((c) => (
              <div key={c.id_consultas} className="consulta-card">
                <div className="hora">
                  <strong>Hora: {c.horario_inicio}</strong>
                </div>

                <div className="nome-paciente">
                  Paciente: <b>{c.Perfi?.nome ?? "—"}</b>
                </div>

                <div className="nome-medico">
                  Médico: <b>{c.Medico?.nome_med ?? "—"}</b>
                </div>

                <div className="tipo-consulta">
                  Tipo de Consulta: <b>{c.TipoConsulta?.designacao ?? "—"}</b>
                </div>

                <button
                  className="btn-ver-mais"
                  onClick={() => {
                    setConsultaSelecionada(c);
                    setMostrarModalDetalhes(true);
                  }}
                >
                  Ver mais
                </button>

                <span className={`estado ${c.estado}`}>
                  {c.estado}
                </span>
              </div>
            ))}
          </aside>
        </div>

        {/* MODAIS (DENTRO DO RETURN PRINCIPAL) */}

        {/* MODAL AGENDAR CONSULTA */}
        {mostrarModalAgendar && (
          <ModalAgendarConsulta
            dataSelecionada={dataSelecionada}
            medicos={medicos}
            aoFechar={() => setMostrarModalAgendar(false)}
            aoAbrirCriarPaciente={() => {
              console.log("DEBUG → cliquei em Criar Paciente");
              setMostrarModalAgendar(false);
              setMostrarModalCriarPaciente(true);
            }}
            aoGuardar={async (payload) => {
              try {
                const formatarHora = (hora) => {
                  if (!hora) return null;
                  return hora.length === 5 ? `${hora}:00` : hora;
                };

                await criarConsulta({
                  id_perfis: payload.id_perfis || null,
                  id_medicos: payload.id_medicos,
                  id_tipo_marcacao: 1,
                  id_tipo_consultas: payload.id_tipo_consultas,
                  data_consulta: payload.data_consulta,
                  horario_inicio: formatarHora(payload.horario_inicio),
                  horario_fim: formatarHora(payload.horario_fim),
                  observacoes: payload.observacoes,
                });

                setMostrarModalAgendar(false);
                // Recarregar consultas do dia
                const dataFormatada = dataSelecionada.toISOString().split("T")[0];
                const novasConsultas = await obterConsultasPorDia({ data: dataFormatada });
                setConsultas(novasConsultas);
              } catch (error) {
                console.error("Erro ao criar consulta:", error);
                throw error;
              }
            }}
          />
        )}

        {/* MODAL CRIAR PACIENTE */}
        {mostrarModalCriarPaciente && (
          <ModalCriarPaciente
            aoFechar={() => setMostrarModalCriarPaciente(false)}
            aoGuardar={async (dados) => {
              try {
                await pacientesService.criar(dados);
                setMostrarModalCriarPaciente(false);
                alert("Paciente criado com sucesso!");
              } catch (err) {
                console.error("Erro ao criar paciente:", err);
                alert(err?.response?.data?.message || "Erro ao criar paciente.");
              }
            }}
          />
        )}

        {/* MODAL DETALHES CONSULTA */}
        {mostrarModalDetalhes && consultaSelecionada && (
          <ModalDetalhesConsulta
            consulta={consultaSelecionada}
            medicos={medicos}
            aoFechar={() => {
              setMostrarModalDetalhes(false);
              setConsultaSelecionada(null);
            }}
            aoAtualizar={async (dadosDoModal) => {
              try {
                const payload = {
                  id_perfis: consultaSelecionada.id_perfis,
                  id_medicos: consultaSelecionada.id_medicos,
                  id_tipo_consultas: consultaSelecionada.id_tipo_consultas,
                  id_tipo_marcacao: consultaSelecionada.id_tipo_marcacao || 1,
                  data_consulta: dadosDoModal.data_consulta,
                  observacoes: dadosDoModal.observacoes,
                  horario_inicio: dadosDoModal.horario_inicio?.substring(0, 5) + ":00",
                  horario_fim: dadosDoModal.horario_fim?.substring(0, 5) + ":00",
                };

                await atualizarConsulta(consultaSelecionada.id_consultas, payload);
                setMostrarModalDetalhes(false);
                setConsultaSelecionada(null);
                // Recarregar consultas do dia
                const dataStr = dataSelecionada.toISOString().split("T")[0];
                const res = await obterConsultasPorDia({ data: dataStr });
                setConsultas(res);
                alert("Alterações guardadas com sucesso!");
              } catch (err) {
                console.error("ERRO:", err.response?.data || err);
                alert("Erro ao guardar: " + (err.response?.data?.message || "Erro desconhecido"));
              }
            }}
          />
        )}

        {/* MODAL BLOQUEAR DIA */}
        {mostrarModalBloquear && (
          <ModalBloquearDia
            aoFechar={() => setMostrarModalBloquear(false)}
            diasBloqueados={diasBloqueados}
            onBloquear={async (data) => {
              await bloquearDia({ data, motivo: "Clínica Fechada" });
              // Recarregar dias bloqueados
              const novosDiasBloqueados = await listarDiasBloqueados();
              setDiasBloqueados(novosDiasBloqueados);
            }}
            onDesbloquear={async (data) => {
              const dia = diasBloqueados.find(d => d.data === data && d.motivo === "Clínica Fechada");
              if (dia) {
                await desbloquearDia(dia.id_dias_bloqueados);
                // Recarregar dias bloqueados
                const novosDiasBloqueados = await listarDiasBloqueados();
                setDiasBloqueados(novosDiasBloqueados);
              }
            }}
          />
        )}
      </div>
    </div>
  );





}