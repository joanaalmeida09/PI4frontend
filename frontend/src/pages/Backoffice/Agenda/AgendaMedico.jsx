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
import ModalBloquearDia from "../../../components_calendario/ModalBloquearDia";
import ModalAbrirHorarioPontual from "../../../components_calendario/ModalAbrirHorarioPontual";
import ModalCriarPaciente from "../../../components_calendario/ModalCriarPaciente";
import CalendarioMensal from "../../../components_calendario/Calendario/CalendarioMensal";
import CalendarioSemanal from "../../../components_calendario/Calendario/CalendarioSemanal";

/* =======================
   SERVICES
======================= */
import { agendaService } from "../../../services/agendaService";
import { medicosService } from "../../../services/medicosService";
import { tiposConsultaService } from "../../../services/tipoConsultaService";
import { tipoMarcacaoService } from "../../../services/tipoMarcacaoService";
import { pacientesService } from "../../../services/pacientesService";

export default function AgendaMedico() {
  const [vista, setVista] = useState("mensal");
  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [medicoSelecionado, setMedicoSelecionado] = useState("todos");

  const [medicos, setMedicos] = useState([]);
  const [consultasDia, setConsultasDia] = useState([]);
  const [agendaMensal, setAgendaMensal] = useState([]);

  const [tiposConsulta, setTiposConsulta] = useState([]);
  const [tiposMarcacao, setTiposMarcacao] = useState([]);

  const [consultaSelecionada, setConsultaSelecionada] = useState(null);

  const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false);
  const [modalAgendarAberto, setModalAgendarAberto] = useState(false);
  const [modalBloquearDiaAberto, setModalBloquearDiaAberto] = useState(false);
  const [modalHorarioPontualAberto, setModalHorarioPontualAberto] = useState(false);
  const [modalCriarPacienteAberto, setModalCriarPacienteAberto] = useState(false);

  /* =======================
     MÉDICOS
  ======================= */
  useEffect(() => {
    medicosService.listar().then(res => setMedicos(res || []));
  }, []);

  /* =======================
     TIPOS
  ======================= */
  useEffect(() => {
    Promise.all([
      tiposConsultaService.listar(),
      tipoMarcacaoService.listar(),
    ]).then(([tc, tm]) => {
      setTiposConsulta(tc || []);
      setTiposMarcacao(tm || []);
    });
  }, []);

  /* =======================
     CONSULTAS DO DIA
  ======================= */
  useEffect(() => {
    const dataISO = dataSelecionada.toISOString().split("T")[0];

    agendaService
      .consultasPorDia(
        dataISO,
        medicoSelecionado !== "todos" ? medicoSelecionado : undefined
      )
      .then(res => setConsultasDia(res || []));
  }, [dataSelecionada, medicoSelecionado]);

  /* =======================
     AGENDA MENSAL
  ======================= */
  async function carregarAgendaMensal() {
    const ano = dataSelecionada.getFullYear();
    const mes = String(dataSelecionada.getMonth() + 1).padStart(2, "0");

    const res = await agendaService.mensal(
      ano,
      mes,
      medicoSelecionado !== "todos" ? medicoSelecionado : undefined
    );

    setAgendaMensal(res || []);
  }

  useEffect(() => {
    if (vista === "mensal") carregarAgendaMensal();
  }, [vista, dataSelecionada, medicoSelecionado]);

  /* =======================
     BLOQUEAR DIA
  ======================= */
  async function bloquearDia({ motivo }) {
    const dataISO = dataSelecionada.toISOString().split("T")[0];
    await agendaService.bloquearDia({ data: dataISO, motivo });
    await carregarAgendaMensal();
    setModalBloquearDiaAberto(false);
  }

  /* =======================
     HORÁRIO PONTUAL
  ======================= */
  async function abrirHorarioPontual(dados) {
    await agendaService.criarHorarioPontual(dados);
    await carregarAgendaMensal();
    setModalHorarioPontualAberto(false);
  }

  return (
    <div className="agenda-page">
      <div className="agenda-wrapper">

        {/* HEADER */}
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
              className="btn-criar-paciente"
              onClick={() => setModalCriarPacienteAberto(true)}
            >
              + Criar Paciente
            </button>

            <button
              className="btn-agendar"
              onClick={() => setModalAgendarAberto(true)}
            >
              + Agendar Consulta
            </button>
          </div>
        </div>

        {/* CONTEÚDO */}
        <div className="agenda-layout">
          <div className="agenda-calendario">
            {vista === "mensal" ? (
              <CalendarioMensal
                dataSelecionada={dataSelecionada}
                aoSelecionarData={setDataSelecionada}
                agendaMensal={agendaMensal}
              />
            ) : (
              <CalendarioSemanal
                dataSelecionada={dataSelecionada}
                consultas={consultasDia}
              />
            )}
          </div>

          <div className="agenda-painel">
            <PainelConsultas
              consultas={consultasDia}
              medicos={medicos}
              data={dataSelecionada}
              medicoSelecionado={medicoSelecionado}
              onBloquearDia={() => setModalBloquearDiaAberto(true)}
              onAbrirHorarioPontual={() => setModalHorarioPontualAberto(true)}
              aoSelecionarConsulta={(c) => {
                setConsultaSelecionada(c);
                setModalDetalhesAberto(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* MODAIS */}
      {modalCriarPacienteAberto && (
        <ModalCriarPaciente
          aberto
          aoFechar={() => setModalCriarPacienteAberto(false)}
          aoConfirmar={async (dados) => {
            await pacientesService.criar(dados);
            setModalCriarPacienteAberto(false);
          }}
        />
      )}

      {modalBloquearDiaAberto && (
        <ModalBloquearDia
          aberto
          data={dataSelecionada}
          aoFechar={() => setModalBloquearDiaAberto(false)}
          aoConfirmar={bloquearDia}
        />
      )}

      {modalHorarioPontualAberto && (
        <ModalAbrirHorarioPontual
          aberto
          dataSelecionada={dataSelecionada}
          aoFechar={() => setModalHorarioPontualAberto(false)}
          aoConfirmar={abrirHorarioPontual}
        />
      )}

      {modalAgendarAberto && (
        <ModalAgendarConsulta
          aberto
          dataSelecionada={dataSelecionada}
          medicos={medicos}
          aoFechar={() => setModalAgendarAberto(false)}
        />
      )}

      {modalDetalhesAberto && consultaSelecionada && (
        <ModalDetalhesConsulta
          consulta={consultaSelecionada}
          aoFechar={() => setModalDetalhesAberto(false)}
        />
      )}
    </div>
  );
}
