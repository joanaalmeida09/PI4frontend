import { useEffect, useState } from "react";

/* =======================
   STYLES
======================= */
import "../../../styles/agendaMedico.css";
import "../../../styles/calendario.css";
import "../../../styles/painelConsultas.css";
import "../../../styles/modalConsulta.css";
import "../../../styles/modalAgendarConsulta.css";

/* =======================
   COMPONENTES
======================= */
import FiltroMedicos from "../../../components_calendario/FiltroMedicos";
import PainelConsultas from "../../../components_calendario/PainelConsultas";
import ModalDetalhesConsulta from "../../../components_calendario/ModalDetalhesConsulta";
import ModalAgendarConsulta from "../../../components_calendario/ModalAgendarConsulta";
import CalendarioMensal from "../../../components_calendario/Calendario/CalendarioMensal";
import CalendarioSemanal from "../../../components_calendario/Calendario/CalendarioSemanal";

/* =======================
   SERVICES
======================= */
import { agendaService } from "../../../services/agendaService";
import { medicosService } from "../../../services/medicosService";
import { consultasService } from "../../../services/consultasService";
import { tiposConsultaService } from "../../../services/tipoConsultaService";
import { tipoMarcacaoService } from "../../../services/tipoMarcacaoService";


export default function AgendaMedico() {
  /* =======================
     ESTADOS
  ======================= */
  const [vista, setVista] = useState("mensal");

  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [medicoSelecionado, setMedicoSelecionado] = useState("todos");

  const [medicos, setMedicos] = useState([]);
  const [consultasDia, setConsultasDia] = useState([]);
  const [agendaMensal, setAgendaMensal] = useState([]);

  const [consultaSelecionada, setConsultaSelecionada] = useState(null);
  const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false);
  const [modalAgendarAberto, setModalAgendarAberto] = useState(false);
  const [tiposConsulta, setTiposConsulta] = useState([]);
  const [tiposMarcacao, setTiposMarcacao] = useState([]);


  /* =======================
     🔹 CARREGAR MÉDICOS
  ======================= */
  useEffect(() => {
    async function carregarMedicos() {
      try {
        const res = await medicosService.listar();
        setMedicos(res || []);
      } catch (err) {
        console.error("Erro ao carregar médicos", err);
      }
    }

    carregarMedicos();
  }, []);

  /* =======================
     🔹 CONSULTAS DO DIA
  ======================= */
  useEffect(() => {
    async function carregarConsultasDia() {
      try {
        const dataISO = dataSelecionada.toISOString().split("T")[0];

        const res = await agendaService.consultasPorDia(
          dataISO,
          medicoSelecionado !== "todos" ? medicoSelecionado : undefined
        );

        setConsultasDia(res || []);
      } catch (err) {
        console.error("Erro ao carregar consultas do dia", err);
      }
    }

    carregarConsultasDia();
  }, [dataSelecionada, medicoSelecionado]);

  /* =======================
     🔹 AGENDA MENSAL
  ======================= */
  useEffect(() => {
    if (vista !== "mensal") return;

    async function carregarAgendaMensal() {
      try {
        const ano = dataSelecionada.getFullYear();
        const mes = String(dataSelecionada.getMonth() + 1).padStart(2, "0");

        const res = await agendaService.mensal(
          ano,
          mes,
          medicoSelecionado !== "todos" ? medicoSelecionado : undefined
        );

        setAgendaMensal(res || []);
      } catch (err) {
        console.error("Erro ao carregar agenda mensal", err);
      }
    }

    carregarAgendaMensal();
  }, [vista, dataSelecionada, medicoSelecionado]);

  /* =======================
    🔹 CarregarTipos
  ======================= */

  useEffect(() => {
    async function carregarAuxiliares() {
      try {
        const [tc, tm] = await Promise.all([
          tiposConsultaService.listar(),
          tipoMarcacaoService.listar(),
        ]);

        setTiposConsulta(tc || []);
        setTiposMarcacao(tm || []);
      } catch (err) {
        console.error("Erro ao carregar tipos", err);
      }
    }

    carregarAuxiliares();
  }, []);

  useEffect(() => {
    console.log("TIPOS CONSULTA:", tiposConsulta);
    console.log("TIPOS MARCACAO:", tiposMarcacao);
  }, [tiposConsulta, tiposMarcacao]);

  /* =======================
     🔹 CRIAR CONSULTA
  ======================= */
  async function criarConsulta(form) {
    try {
      const payload = {
        id_medicos: form.id_medicos,
        id_pacientes: form.id_pacientes || 1, // mock temporário
        data_consulta: form.data,
        horario_inicio: form.hora_inicio,
        horario_fim: form.hora_fim,
        tipo: form.tipo_consulta,
        observacoes: form.observacoes,
      };

      // 1️⃣ criar no backend
      await consultasService.criarConsulta(payload);

      // 2️⃣ refrescar consultas do dia
      const dataISO = dataSelecionada.toISOString().split("T")[0];
      const novasConsultas = await agendaService.consultasPorDia(
        dataISO,
        medicoSelecionado !== "todos" ? medicoSelecionado : undefined
      );
      setConsultasDia(novasConsultas || []);

      // 3️⃣ refrescar agenda mensal
      const ano = dataSelecionada.getFullYear();
      const mes = String(dataSelecionada.getMonth() + 1).padStart(2, "0");

      const novaAgenda = await agendaService.mensal(
        ano,
        mes,
        medicoSelecionado !== "todos" ? medicoSelecionado : undefined
      );
      setAgendaMensal(novaAgenda || []);

      // 4️⃣ fechar modal
      setModalAgendarAberto(false);
    } catch (err) {
      console.error("Erro ao criar consulta", err);
      alert("Erro ao criar consulta");
    }
  }

  /* =======================
     RENDER
  ======================= */
  return (
    <div className="agenda-page">
      <div className="agenda-wrapper">

        {/* ================= HEADER ================= */}
        <div className="agenda-header">
          <div>
            <h1>Agenda</h1>
            <span className="agenda-mes">
              {dataSelecionada.toLocaleDateString("pt-PT", {
                month: "long",
                year: "numeric",
              })}
            </span>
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

            <FiltroMedicos
              medicos={medicos}
              medicoSelecionado={medicoSelecionado}
              aoSelecionarMedico={setMedicoSelecionado}
            />

            <button
              className="btn-agendar"
              onClick={() => setModalAgendarAberto(true)}
            >
              + Agendar Consulta
            </button>
          </div>
        </div>

        {/* ================= CONTEÚDO ================= */}
        <div className="agenda-layout">
          <div className="agenda-calendario">
            {vista === "mensal" ? (
              <CalendarioMensal
                dataSelecionada={dataSelecionada}
                aoSelecionarData={setDataSelecionada}
                agendaMensal={agendaMensal}
              />
            ) : (
              <CalendarioSemanal dataSelecionada={dataSelecionada} />
            )}
          </div>

          <div className="agenda-painel">
            <PainelConsultas
              consultas={consultasDia}
              medicos={medicos}
              data={dataSelecionada}
              aoSelecionarConsulta={(consulta) => {
                setConsultaSelecionada(consulta);
                setModalDetalhesAberto(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* ================= MODAL AGENDAR ================= */}
      {modalAgendarAberto && (
        <ModalAgendarConsulta
          aberto={modalAgendarAberto}
          dataSelecionada={dataSelecionada}
          medicos={medicos}
          tiposConsulta={tiposConsulta}
          tiposMarcacao={tiposMarcacao}
          aoFechar={() => setModalAgendarAberto(false)}
          aoGuardar={criarConsulta}
        />
      )}

      {/* ================= MODAL DETALHES ================= */}
      {modalDetalhesAberto && consultaSelecionada && (
        <ModalDetalhesConsulta
          consulta={consultaSelecionada}
          medicos={medicos}
          tiposConsulta={tiposConsulta}
          tiposMarcacao={tiposMarcacao}
          aoFechar={() => {
            setModalDetalhesAberto(false);
            setConsultaSelecionada(null);
          }}
          aoGuardar={(dadosEditados) => {
            console.log("EDITAR:", dadosEditados);
          }}
          aoCancelar={(id) => {
            console.log("CANCELAR:", id);
          }}
        />
      )}
    </div>
  );
}
