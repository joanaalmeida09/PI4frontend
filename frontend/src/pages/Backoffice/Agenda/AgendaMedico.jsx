import React, { useState, useEffect } from 'react';
import "../../../styles/agendaMedico.css";
import { obterMatrizCalendario } from "../../../utils/CalendarioUtils";
//mimiimi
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

/* CALENDÁRIO MENSAL */
function CalendarioMensal({
  dataSelecionada,
  agendaMensal,
  consultasPorDiaMapa,
  aoSelecionarData,
  diasBloqueados,
  setDiaBloqueadoSelecionado,
  setMostrarModalDesbloquear
}) {
  const ano = dataSelecionada.getFullYear();
  const mes = dataSelecionada.getMonth();
  const matriz = obterMatrizCalendario(ano, mes);

  // Mapa da agenda mensal (caso precises no futuro)
  const mapaDias = {};
  agendaMensal.forEach((d) => {
    if (d.data) {
      mapaDias[d.data] = d;
    }
  });

  // Mapa de dias bloqueados
  const mapaBloqueos = {};
  diasBloqueados.forEach((d) => {
    if (d.data) {
      mapaBloqueos[d.data] = d;
    }
  });

  const hojeISO = new Date().toISOString().split("T")[0];

  return (
    <div className="calendario">
      {/* CABEÇALHO DOS DIAS DA SEMANA */}
      <div className="calendario-semana">
        {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* GRELHA DO CALENDÁRIO */}
      <div className="calendario-grelha">
        {matriz.map((data, idx) => {
          if (!data) {
            return <div key={idx} className="dia vazio" />;
          }

          const iso = data.toISOString().split("T")[0];
          const bloqueio = mapaBloqueos[iso];
          const diaAgenda = mapaDias[iso]; // Dados da agenda (inclui medicos e consultas)
          const medicosNoDia = diaAgenda?.medicos || [];
          const diaSelecionadoISO = dataSelecionada.toISOString().split("T")[0];
          const estaSelecionado = iso === diaSelecionadoISO;
          const isOutroMes = data.getMonth() !== mes;
          return (
            <div
              key={idx}
              className={`dia
                ${isOutroMes ? "outro-mes" : ""}
                ${bloqueio ? "bloqueado" : ""}
                ${iso === hojeISO ? "hoje" : ""}
                ${estaSelecionado ? "selecionado" : ""}
            `}
              onClick={() => {
                if (bloqueio) {
                  setDiaBloqueadoSelecionado(bloqueio);
                  setMostrarModalDesbloquear(true);
                } else {
                  aoSelecionarData(data);
                }
              }}
              title={
                bloqueio
                  ? `Dia bloqueado: ${bloqueio.motivo || "Sem motivo"}`
                  : ""
              }
            >
              {/* NÚMERO DO DIA */}
              <span className="numero-dia">{data.getDate()}</span>

              {/* ETIQUETAS DOS MÉDICOS (APENAS VISUAL) */}
              {!bloqueio && medicosNoDia.length > 0 && (
                <div className="etiquetas-medicos">
                  {medicosNoDia.map((medico) => (
                    <div
                      key={medico.id_medicos}
                      className="etiqueta-medico"
                      title={medico.nome_med}
                    >
                      {medico.nome_med}
                    </div>
                  ))}
                </div>
              )}

              {/* BLOQUEIO */}
              {bloqueio && (
                <div className="etiqueta-bloqueio">🔒</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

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

/*CALENDÁRIO SEMANAL*/
function CalendarioSemanal({ dataSelecionada, consultas, diasBloqueados = [] }) {
  const inicioSemana = new Date(dataSelecionada);
  const diaSemana = inicioSemana.getDay() || 7;
  inicioSemana.setDate(inicioSemana.getDate() - diaSemana + 1);

  const diasSemana = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(inicioSemana);
    d.setDate(inicioSemana.getDate() + i);
    return d;
  });

  // Criar mapa de dias bloqueados
  const mapaBloqueos = {};
  diasBloqueados.forEach((d) => {
    if (d.data) {
      mapaBloqueos[d.data] = d;
    }
  });

  const horas = [];
  let h = 9,
    m = 30;

  while (h < 19 || (h === 19 && m <= 30)) {
    horas.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    m += 15;
    if (m === 60) {
      h++;
      m = 0;
    }
  }

  return (
    <div className="calendario-semanal">
      <div className="cabecalho">
        <div className="col-hora">Hora</div>
        {diasSemana.map((dia) => {
          const iso = dia.toISOString().split("T")[0];
          const bloqueio = mapaBloqueos[iso];

          return (
            <div
              key={dia.toISOString()}
              className={`col-dia ${bloqueio ? "dia-bloqueado" : ""}`}
              title={bloqueio ? `Dia bloqueado: ${bloqueio.motivo || "Sem motivo"}` : ""}
            >
              <div>
                {dia.toLocaleDateString("pt-PT", {
                  weekday: "short",
                  day: "numeric",
                })}
              </div>
              {bloqueio && <div className="icone-bloqueio">🔒</div>}
            </div>
          );
        })}
      </div>

      <div className="corpo-scroll">
        {horas.map((hora) => (
          <div key={hora} className="linha-hora">
            <div className="hora">{hora}</div>

            {diasSemana.map((dia) => {
              const iso = dia.toISOString().split("T")[0];
              const bloqueio = mapaBloqueos[iso];
              const consulta = consultas.find(
                (c) =>
                  c.data_consulta === iso &&
                  c.horario_inicio?.substring(0, 5) === hora
              );

              return (
                <div
                  key={iso + hora}
                  className={`celula ${bloqueio ? "bloqueada" : ""}`}
                >
                  {bloqueio && !consulta && (
                    <div className="bloqueio-visual">🔒</div>
                  )}
                  {consulta && (
                    <div className="consulta-bloco">
                      <strong>{consulta.Perfi?.nome}</strong>
                      <div>{consulta.TipoConsultas?.designacao}</div>
                      <small>
                        {consulta.Medicos?.Utilizadores?.nome}
                      </small>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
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

          {/* BOTÃO CRIAR PACIENTE (FOTO 2/3) */}
          <button
            type="button"
            className="btn-criar-paciente"
            onClick={aoAbrirCriarPaciente}
            style={{
              backgroundColor: '#b09677', color: 'white !important', border: 'none',
              padding: '8px 15px', borderRadius: '8px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold'
            }}
          >
            <span style={{ fontSize: '20px' }}>+</span> Criar Paciente
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-conteudo">
          {erro && <p style={{ color: "red", gridColumn: "1/-1", fontWeight: "bold", margin: "10px 0" }}>{erro}</p>}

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

            <label>Data</label>
            <input type="date" name="data_consulta" value={form.data_consulta} onChange={handleChange} required />
          </div>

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
            />
          </div>

          <div className="modal-acoes" style={{ gridColumn: "1/-1", display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
            <button type="button" className="btn-cancelar" onClick={aoFechar}>Cancelar</button>
            <button type="submit" className="btn-guardar" disabled={carregando} style={{ backgroundColor: '#b09677', color: 'white' }}>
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
              />
            )}

            {vista === "semanal" && (
              <CalendarioSemanal
                dataSelecionada={dataSelecionada}
                consultas={consultas}
                diasBloqueados={diasBloqueados}
              />
            )}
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

        {/* MODAL AGENDAR CONSULTA */}
        {mostrarModalAgendar && (
          <ModalAgendarConsulta
            dataSelecionada={dataSelecionada}
            medicos={medicos}
            aoFechar={() => setMostrarModalAgendar(false)}

            /* 🔹 ABRIR MODAL CRIAR PACIENTE */
            aoAbrirCriarPaciente={() => {
              console.log("DEBUG → cliquei em Criar Paciente");
              setMostrarModalAgendar(false);
              setMostrarModalCriarPaciente(true);
            }}

            aoGuardar={async (payload) => {
              try {
                // Garantir formato HH:mm:ss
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

                // Atualizar painel lateral
                const dataFormatada = dataSelecionada.toISOString().split("T")[0];
                const novasConsultas = await obterConsultasPorDia({
                  data: dataFormatada,
                });
                setConsultas(novasConsultas);

              } catch (error) {
                console.error("Erro ao criar consulta:", error);
                throw error;
              }
            }}
          />
        )}

        {/* ✅ PASSO 4 — MODAL CRIAR PACIENTE */}
        {mostrarModalCriarPaciente && (
          <ModalCriarPaciente
            aoFechar={() => {
              console.log("DEBUG → fechar modal criar paciente");
              setMostrarModalCriarPaciente(false);
            }}

            aoGuardar={async (dados) => {
              try {
                console.log("DEBUG → a criar paciente", dados);

                await pacientesService.criar(dados);

                setMostrarModalCriarPaciente(false);
                alert("Paciente criado com sucesso!");

                // (opcional no futuro)
                // reabrir o modal de agendamento
                // setMostrarModalAgendar(true);

              } catch (err) {
                console.error("Erro ao criar paciente:", err);
                alert(
                  err?.response?.data?.message ||
                  "Erro ao criar paciente."
                );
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
                // CONSTRUÇÃO DO PAYLOAD LIMPO
                const payload = {
                  id_perfis: consultaSelecionada.id_perfis,
                  id_medicos: consultaSelecionada.id_medicos,
                  id_tipo_consultas: consultaSelecionada.id_tipo_consultas,
                  id_tipo_marcacao: consultaSelecionada.id_tipo_marcacao || 1,
                  data_consulta: dadosDoModal.data_consulta,
                  observacoes: dadosDoModal.observacoes,
                  // Garante formato HH:mm:00
                  horario_inicio: dadosDoModal.horario_inicio?.substring(0, 5) + ":00",
                  horario_fim: dadosDoModal.horario_fim?.substring(0, 5) + ":00",
                };

                // 1. Chamar o serviço (usando o id_consultas para bater no router.put('/editar/:id_consultas'))
                await atualizarConsulta(consultaSelecionada.id_consultas, payload);

                // 2. Fechar e limpar
                setMostrarModalDetalhes(false);
                setConsultaSelecionada(null);

                // 3. Atualizar a lista de consultas no ecrã para refletir as mudanças
                const dataStr = dataSelecionada.toISOString().split("T")[0];
                const res = await obterConsultasPorDia({ data: dataStr });
                setConsultas(res);

                alert("Alterações guardadas com sucesso!");
              } catch (err) {
                console.error("ERRO COMPLETO:", err.response?.data || err);
                const msgErro = err.response?.data?.message || "Verifique se os campos estão corretos.";
                alert("Erro ao guardar: " + msgErro);
              }
            }}
          />
        )}

        {/* ✅ MODAL DESBLOQUEAR (ESTE É O QUE FALTAVA) */}
        {mostrarModalDesbloquear && diaBloqueadoSelecionado && (
          <ModalDesbloquearDia
            dia={diaBloqueadoSelecionado}
            aoFechar={() => {
              setMostrarModalDesbloquear(false);
              setDiaBloqueadoSelecionado(null);
            }}
            aoConfirmar={async () => {
              try {
                await desbloquearDia(
                  diaBloqueadoSelecionado.id_dias_bloqueados
                );

                const diasAtualizados = await listarDiasBloqueados();
                setDiasBloqueados(diasAtualizados);

                setMostrarModalDesbloquear(false);
                setDiaBloqueadoSelecionado(null);

              }
              catch (err) {
                console.error("Erro ao desbloquear dia:", err);

                alert(
                  err?.response?.data?.message ||
                  err?.message ||
                  "Não foi possível desbloquear o dia."
                );

              }
            }}
          />
        )}

        {mostrarModalHorarioPontual && (
          <ModalHorarioPontual
            aoFechar={() => setMostrarModalHorarioPontual(false)}
          />
        )}
      </div>
    </div>
  );
}
