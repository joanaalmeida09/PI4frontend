import React, { useState, useEffect } from 'react';
import "../../../styles/agendaMedico.css";
import { obterMatrizCalendario } from "../../../utils/CalendarioUtils";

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

// CORES FIXAS POR MÉDICO (NÃO ROTATIVO)
export const CORES_MEDICOS = {
  1: "#8B6640", // Diogo Calçada
  2: "#B49B6D", // Silvia Coimbra
  3: "#4E3E30", // Melissa Pinto
};

// Função segura para obter a cor do médico
export function corDoMedico(id_medicos) {
  if (!id_medicos) return "#ccc";
  return CORES_MEDICOS[id_medicos] || "#b09677"; // fallback
}


/* CALENDÁRIO MENSAL – CORRIGIDO E INDEPENDENTE */

function CalendarioMensal({
  dataSelecionada,
  agendaMensal = [], // Valor padrão para evitar erros de array
  aoSelecionarData,
  diasBloqueados = [],
  setDiaBloqueadoSelecionado,
  setMostrarModalDesbloquear,
  corDoMedico // Certifica-te que passas esta prop no componente pai
}) {
  const ano = dataSelecionada.getFullYear();
  const mes = dataSelecionada.getMonth();

  // Função interna para gerar a matriz (evita erro de função não definida)
  const gerarMatriz = (y, m) => {
    const primeiroDia = new Date(y, m, 1);
    const ultimoDia = new Date(y, m + 1, 0);
    let shift = primeiroDia.getDay() - 1;
    if (shift === -1) shift = 6;
    const dias = [];
    for (let i = 0; i < shift; i++) dias.push(null);
    for (let d = 1; d <= ultimoDia.getDate(); d++) dias.push(new Date(y, m, d));
    return dias;
  };

  const matriz = gerarMatriz(ano, mes);
  const hojeISO = new Date().toISOString().split("T")[0];

  // Mapas de dados
  const mapaDias = {};
  agendaMensal.forEach((d) => { if (d.data) mapaDias[d.data] = d; });

  const mapaBloqueos = {};
  diasBloqueados.forEach((d) => { if (d.data) mapaBloqueos[d.data] = d; });

  // Lógica de cores da legenda
  const obterCorOcupacao = (total) => {
    if (total === 0) return null;
    if (total <= 2) return "#4CAF50"; // Verde (Baixa)
    if (total <= 5) return "#FFD54F"; // Amarelo (Média)
    return "#EF5350"; // Vermelho (Cheio)
  };

  // Verificação de segurança para a função de cor
  const safeCorDoMedico = (id) => {
    if (typeof corDoMedico === 'function') {
      return corDoMedico(id);
    }
    return "#8B6E4E"; // Cor padrão caso a função falhe
  };

  return (
    <div className="calendario">
      <div className="calendario-semana">
        {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="calendario-grelha">
        {matriz.map((data, idx) => {
          if (!data) return <div key={idx} className="dia vazio" />;

          const iso = data.toISOString().split("T")[0];
          const bloqueio = mapaBloqueos[iso];
          const diaAgenda = mapaDias[iso];
          const totalConsultas = diaAgenda?.consultas?.length || 0;
          const corOcupacao = obterCorOcupacao(totalConsultas);
          const medicosNoDia = diaAgenda?.medicos || [];

          return (
            <div
              key={idx}
              className={`dia ${data.getMonth() !== mes ? "outro-mes" : ""} ${bloqueio ? "bloqueado" : ""} ${iso === hojeISO ? "hoje" : ""} ${iso === dataSelecionada.toISOString().split("T")[0] ? "selecionado" : ""}`}
              onClick={() => {
                if (bloqueio) {
                  setDiaBloqueadoSelecionado(bloqueio);
                  setMostrarModalDesbloquear(true);
                } else {
                  aoSelecionarData(data);
                }
              }}
            >
              <span className="numero-dia">{data.getDate()}</span>

              {/* BARRA DE OCUPAÇÃO */}
              {!bloqueio && corOcupacao && (
                <div style={{ width: '25px', height: '5px', backgroundColor: corOcupacao, borderRadius: '2px', margin: '4px auto' }} />
              )}

              {/* ETIQUETAS DOS MÉDICOS */}
              {!bloqueio && medicosNoDia.length > 0 && (
                <div className="etiquetas-medicos">
                  {medicosNoDia.map((med) => (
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

              {bloqueio && <div className="etiqueta-bloqueio">🔒</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}



//MODAL BLOQUEAR DIA
//Desbloquear dia Modal
function ModalDesbloquearDia({ dia, aoFechar, aoConfirmar }) {
  return (
    <div className="modal-overlay">
      <div className="modal modal-bloquear">
        <h3>Desbloquear dia</h3>

        <p>
          Tem a certeza que deseja desbloquear o dia{" "}
          <strong>{dia.data}</strong>?
        </p>

        {dia.motivo && (
          <p className="texto-suave">
            Motivo do bloqueio: {dia.motivo}
          </p>
        )}

        <div className="modal-acoes">
          <button className="btn-cancelar" onClick={aoFechar}>
            Cancelar
          </button>
          <button className="btn-guardar" onClick={aoConfirmar}>
            Desbloquear
          </button>
        </div>
      </div>
    </div>
  );
}


/* CALENDÁRIO SEMANAL – CORRIGIDO PARA MOSTRAR TODAS AS CONSULTAS */

function CalendarioSemanal({
  dataSelecionada,
  consultas = [],
  diasBloqueados = [],
  aoSelecionarData,
  setDiaBloqueadoSelecionado,
  setMostrarModalDesbloquear,
  corDoMedico 
}) {
  const inicioSemana = new Date(dataSelecionada);
  const diaSemana = inicioSemana.getDay();
  const diff = diaSemana === 0 ? -6 : 1 - diaSemana;
  inicioSemana.setDate(inicioSemana.getDate() + diff);

  const diasSemana = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(inicioSemana);
    d.setDate(inicioSemana.getDate() + i);
    return d;
  });

  const mapaBloqueos = {};
  diasBloqueados.forEach((d) => { if (d?.data) mapaBloqueos[d.data] = d; });

  const horas = [];
  let h = 9, m = 30;
  while (h < 19 || (h === 19 && m === 0)) {
    horas.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    m += 15; if (m === 60) { h++; m = 0; }
  }

  const obterCorOcupacao = (total) => {
    if (total === 0) return null;
    if (total <= 2) return "#4CAF50"; 
    if (total <= 5) return "#FFD54F"; 
    return "#EF5350"; 
  };

  const safeCorDoMedico = (id) => {
    if (typeof corDoMedico === 'function') {
      return corDoMedico(id);
    }
    return "#8B6E4E"; 
  };

  return (
    <div className="semanalagenda-container">
      <div className="semanalagenda-cabecalho-wrapper">
        <div className="semanalagenda-grid-base semanalagenda-cabecalho">
          <div className="semanalagenda-col-hora-topo"><span>HORA</span></div>

          <div className="semanalagenda-col-seta-inter">
            <button className="semanalagenda-seta-inline" onClick={() => {
              const d = new Date(dataSelecionada); d.setDate(d.getDate() - 7); aoSelecionarData(d);
            }}>❮</button>
          </div>

          {diasSemana.map((dia) => {
            const iso = dia.toISOString().split("T")[0];
            const totalNoDia = (consultas || []).filter(c => c.data_consulta === iso).length;
            const corOcupacao = obterCorOcupacao(totalNoDia);

            return (
              <div key={iso} className="semanalagenda-col-dia">
                <span className="semanalagenda-txt-dia">{dia.toLocaleDateString("pt-PT", { weekday: "long" })}</span>
                <strong className="semanalagenda-num-dia">{dia.getDate()}</strong>

                {corOcupacao && (
                  <div style={{ width: '30px', height: '5px', backgroundColor: corOcupacao, borderRadius: '2px', margin: '4px auto 0' }} />
                )}
              </div>
            );
          })}

          <div className="semanalagenda-col-seta-inter">
            <button className="semanalagenda-seta-inline" onClick={() => {
              const d = new Date(dataSelecionada); d.setDate(d.getDate() + 7); aoSelecionarData(d);
            }}>❯</button>
          </div>
        </div>
      </div>

      <div className="semanalagenda-corpo-scroll">
        {horas.map((hora) => (
          <div key={hora} className="semanalagenda-grid-base semanalagenda-linha">
            <div className="semanalagenda-celula-hora">{hora}</div>
            <div className="semanalagenda-celula-vazia"></div>

            {diasSemana.map((dia) => {
              const iso = dia.toISOString().split("T")[0];
              const bloqueio = mapaBloqueos[iso];
              
              // ✅ CORREÇÃO: Usamos filter para pegar todas as consultas deste horário
              const consultasNoHorario = (consultas || []).filter(c =>
                c?.data_consulta === iso && c?.horario_inicio?.substring(0, 5) === hora
              );

              return (
                <div
                  key={`${iso}-${hora}`}
                  className={`semanalagenda-celula-dia ${bloqueio ? "semanalagenda-bloqueada" : ""}`}
                  onClick={() => {
                    if (bloqueio) {
                      setDiaBloqueadoSelecionado(bloqueio);
                      setMostrarModalDesbloquear(true);
                    } else {
                      aoSelecionarData(dia);
                    }
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '2px' }}
                >
                  {/* ✅ Mapeamos o array para mostrar todos os médicos presentes */}
                  {consultasNoHorario.map((c, index) => (
                    <div 
                      key={c.id_consultas || index} 
                      className="semanalagenda-bloco-consulta" 
                      style={{ backgroundColor: safeCorDoMedico(c.id_medicos) }}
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
    id_tipo_consultas: "",
    horario_inicio: "",
    horario_fim: "",
    data_consulta: dataSelecionada ? dataSelecionada.toISOString().split("T")[0] : "",
    observacoes: "",
  });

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
    listarHorariosPontuais(form.id_medicos)
      .then((horarios) => {
        if (!horarios || horarios.length === 0) {
          setHorariosDisponiveis(gerarSlots("09:00", "18:15", 15));
        } else {
          const slots = horarios.flatMap(h => gerarSlots(h.horario_inicio, h.horario_fim, 15));
          setHorariosDisponiveis([...new Set(slots)].sort());
        }
      })
      .catch(() => setHorariosDisponiveis(gerarSlots("09:00", "18:15", 15)));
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

      // Lógica de Duração Automática (Anotação Rosa da Foto)
      if (name === "id_tipo_consultas" || name === "horario_inicio") {
        const tipoSelecionado = tiposConsulta.find(
          t => String(t.id_tipo_consultas) === String(novoForm.id_tipo_consultas)
        );

        const duracao = tipoSelecionado?.duracao_estimada || 30;

        if (novoForm.horario_inicio) {
          const HORA_FECHO = "19:00";

          const [h, m] = novoForm.horario_inicio.split(":").map(Number);

          // calcular hora fim automática
          const dataAux = new Date();
          dataAux.setHours(h, m + duracao);

          let horaFimAuto = `${String(dataAux.getHours()).padStart(2, "0")}:${String(
            dataAux.getMinutes()
          ).padStart(2, "0")}`;

          // ⛔ se passar das 19:00, força 19:00
          if (horaFimAuto > HORA_FECHO) {
            horaFimAuto = HORA_FECHO;
          }

          // gerar opções de fim até às 19:00
          const opcoesFim = gerarSlots(
            novoForm.horario_inicio,
            "19:15", // para incluir 19:00
            15
          ).filter(hora => hora <= HORA_FECHO);

          setHorasFim(opcoesFim);

          novoForm.horario_fim = horaFimAuto;
        }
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

        {/* COLUNA ESQUERDA */}
        <div className="coluna-esquerda">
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

            {mostrarSugestoes && sugestoesPacientes.length > 0 && (
              <ul className="lista-sugestoes-input" style={{
                position: 'absolute', width: '100%', background: 'white',
                border: '1px solid #ccc', zIndex: 2000, padding: 0, listStyle: 'none',
                maxHeight: '180px', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
              }}>
                {sugestoesPacientes.map(p => (
                  <li key={p.id_perfis}
                    style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                    onClick={() => {
                      setForm(prev => ({ ...prev, id_perfis: p.id_perfis }));
                      setQueryPaciente(p.nome);
                      setMostrarSugestoes(false);
                    }}>
                    {p.nome}
                  </li>
                ))}
              </ul>
            )}
            {!form.id_perfis && queryPaciente.length > 2 && (
              <small style={{ color: "#e67e22", marginTop: "4px", display: "block" }}>
                ℹ️ Paciente novo. Será registado como externo.
              </small>
            )}
          </div>

          <label>Médico/a</label>
          <select name="id_medicos" value={form.id_medicos} onChange={handleChange} required>
            <option value="">Escolha um médico...</option>
            {medicos?.map(m => (
              <option key={m.id_medicos} value={m.id_medicos}>{m.nome_med}</option>
            ))}
          </select>

          {/* DATA COM SELETOR DE GRELHA */}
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
        </div>

        {/* COLUNA DIREITA */}
        <div className="coluna-direita">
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

          <label>Tipo de Consulta</label>
          <select name="id_tipo_consultas" value={form.id_tipo_consultas} onChange={handleChange} required>
            <option value="">Escolha a especialidade...</option>
            {tiposConsulta.map(t => (
              <option key={t.id_tipo_consultas} value={t.id_tipo_consultas}>
                {t.designacao} ({t.duracao_estimada || 30} min)
              </option>
            ))}
          </select>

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

function ModalHorarioPontual({ aoFechar }) {
  const [form, setForm] = useState({

    data: "",
    hora_inicio: "",
    hora_fim: "",
    duracao: 30,
    notas: "",
  });

  const [horasInicio, setHorasInicio] = useState([]);
  const [horasFim, setHorasFim] = useState([]);
  const [medicos, setMedicos] = useState([]);

  const HORA_FECHO = "19:00";

  const gerarSlots = (inicio, fim, intervalo = 15) => {
    if (!inicio || !fim) return [];
    const slots = [];
    let [h, m] = inicio.split(":").map(Number);
    const [hf, mf] = fim.split(":").map(Number);

    while (h < hf || (h === hf && m < mf)) {
      slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
      m += intervalo;
      if (m >= 60) {
        h++;
        m = 0;
      }
    }
    return slots;
  };

  useEffect(() => {
    const slotsInicio = gerarSlots("09:00", "18:15", 15);
    setHorasInicio(slotsInicio);
  }, []);

  useEffect(() => {
    listarMedicos()
      .then(setMedicos)
      .catch(() => setMedicos([]));
  }, []);

  useEffect(() => {
    if (!form.hora_inicio || !form.duracao) return;

    const [h, m] = form.hora_inicio.split(":").map(Number);

    const dataAux = new Date();
    dataAux.setHours(h, m + Number(form.duracao));

    let horaFimAuto = `${String(dataAux.getHours()).padStart(2, "0")}:${String(
      dataAux.getMinutes()
    ).padStart(2, "0")}`;

    // ⛔ nunca passar das 19:00
    if (horaFimAuto > HORA_FECHO) {
      horaFimAuto = HORA_FECHO;
    }

    const opcoesFim = gerarSlots(
      form.hora_inicio,
      "19:15",
      15
    ).filter(h => h <= HORA_FECHO);

    setHorasFim(opcoesFim);
    setForm(prev => ({ ...prev, hora_fim: horaFimAuto }));
  }, [form.hora_inicio, form.duracao]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await criarHorarioPontual({
        data: form.data,
        horario_inicio: form.hora_inicio + ":00",
        horario_fim: form.hora_fim + ":00",
        notas: form.notas || null,
      });

      alert("Horário pontual criado com sucesso!");
      aoFechar();
    } catch (err) {
      console.error("Erro ao criar horário pontual:", err);
      alert(
        err?.response?.data?.message ||
        "Erro ao criar horário pontual."
      );
    }
  };



  return (
    <div className="modal-overlay">
      <div className="modal modal-horario-pontual">
        <h3>Abrir Horário Pontual</h3>

        <p className="subtexto-modal">
          Esta opção abre um período extra de atendimento apenas neste dia.
        </p>

        <form onSubmit={handleSubmit}>

          <div className='container-modal'>
            <label>Data</label>
            <input
              type="date"
              name="data"
              onChange={handleChange}
              required
            />
          </div>

          <div className='container-modal'>
            <label>Horário</label>
            <div style={{ display: "flex", gap: "10px" }}>
              <select
                name="hora_inicio"
                value={form.hora_inicio}
                onChange={handleChange}
                required
              >
                <option value="">--:--</option>
                {horasInicio.map(h => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>

              <select
                name="hora_fim"
                value={form.hora_fim}
                onChange={handleChange}
                required
              >
                <option value="">--:--</option>
                {horasFim.map(h => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
          </div>

          <div className='container-modal'>
            <label>Notas</label>
            <textarea
              name="notas"
              placeholder="Escreve algo aqui..."
              onChange={handleChange}
            />
          </div>

          <div className="modal-acoes">
            <button type="button" className="btn-cancelar" onClick={aoFechar}>
              Cancelar
            </button>
            <button type="submit" className="btn-guardar">
              Confirmar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/*MODAL BLOQUEAR DIA */
function ModalBloquearDia({ dataSelecionada, aoFechar, aoGuardar }) {
  const [motivo, setMotivo] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      await aoGuardar({
        data: dataSelecionada.toISOString().split("T")[0],
        motivo: motivo.trim(),
      });
    } catch (err) {
      setErro(err.response?.data?.message || "Erro ao bloquear dia. Tente novamente.");
      setCarregando(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-bloquear">
        <h3>Bloquear dia</h3>

        {erro && <div className="modal-erro">{erro}</div>}

        <form onSubmit={handleSubmit}>
          <label>Data</label>
          <input
            type="date"
            value={dataSelecionada.toISOString().split("T")[0]}
            disabled
          />

          <label>Motivo (opcional)</label>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ex: Fim de semana, Férias, etc."
            disabled={carregando}
          />

          <div className="modal-acoes">
            <button
              type="button"
              className="btn-cancelar"
              onClick={aoFechar}
              disabled={carregando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-guardar"
              disabled={carregando}
            >
              {carregando ? "A bloquear..." : "Bloquear dia"}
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

  // Atualiza o formulário sempre que a consulta selecionada mudar (ex: ao trocar de consulta na agenda)
  useEffect(() => {
    if (consulta) {
      setForm({ ...consulta });
      setEditando(false); // Garante que começa sempre em modo visualização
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

                      aoFechar(); // fecha o modal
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



  // 🔹 CONSULTAS DO DIA (PAINEL LATERAL)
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

  
return (
  <div className="agenda-page">
    <div className="agenda-wrapper">
      <div className="agenda-header">
        <div className="agenda-titulo">
          <h1>Agenda</h1>

          <button
            className="agenda-mes"
            onClick={() =>
              document.getElementById("picker-mes").showPicker()
            }
          >
            {dataSelecionada.toLocaleDateString("pt-PT", {
              month: "long",
              year: "numeric",
            })}
            <span className="seta-mes">⌄</span>
          </button>

          <input
            id="picker-mes"
            type="month"
            style={{ display: "none" }}
            value={`${dataSelecionada.getFullYear()}-${String(
              dataSelecionada.getMonth() + 1
            ).padStart(2, "0")}`}
            onChange={(e) => {
              const [ano, mes] = e.target.value.split("-");
              setDataSelecionada(new Date(ano, mes - 1, 1));
            }}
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
              corDoMedico={corDoMedico} /* CORREÇÃO: Propriedade adicionada */
            />
          )}

          {vista === "semanal" && (
            <CalendarioSemanal
              dataSelecionada={dataSelecionada}
              consultas={consultas}
              diasBloqueados={diasBloqueados}
              aoSelecionarData={setDataSelecionada}
              setDiaBloqueadoSelecionado={setDiaBloqueadoSelecionado}
              setMostrarModalDesbloquear={setMostrarModalDesbloquear}
              corDoMedico={corDoMedico} /* CORREÇÃO: Propriedade adicionada */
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

          {medicoSelecionado !== "todos" && (
            <>
              <button
                className="btn-bloquear-dia"
                onClick={() => setMostrarModalBloquear(true)}
              >
                🔒 Bloquear dia
              </button>

              <button
                className="btn-horario-pontual"
                onClick={() => setMostrarModalHorarioPontual(true)}
              >
                ⏱️ Abrir Horário Pontual
              </button>
            </>
          )}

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
                Nome: <b>{c.Perfi?.nome ?? "—"}</b>
              </div>

              <div className="nome-medico">
                Médico: <b>{c.Medico?.nome_med ?? "—"}</b>
              </div>

              <div className="tipo-consulta">
                {c.TipoConsulta?.designacao ?? "—"}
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

      {/* MODAL BLOQUEAR */}
      {mostrarModalBloquear && (
        <ModalBloquearDia
          dataSelecionada={dataSelecionada}
          aoFechar={() => setMostrarModalBloquear(false)}
          aoGuardar={async (payload) => {
            await bloquearDia(payload);
            setMostrarModalBloquear(false);
            const diasAtualizados = await listarDiasBloqueados();
            setDiasBloqueados(diasAtualizados);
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
    </div>
  </div>
);

    

    
    
}
