import { useEffect, useState } from "react";
import "../../../styles/agendaMedico.css";

import { obterMatrizCalendario } from "../../../utils/CalendarioUtils";

// SERVICES
import {
  obterAgendaMensal,
  obterConsultasPorDia,
} from "../../../services/agendaService";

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

/*CALENDÁRIO MENSAL*/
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

  const mapaDias = {};
  agendaMensal.forEach((d) => {
    mapaDias[d.data] = d;
  });

  // Criar mapa de dias bloqueados
  const mapaBloqueos = {};
  diasBloqueados.forEach((d) => {
    if (d.data) {
      mapaBloqueos[d.data] = d;
    }
  });

  const hojeISO = new Date().toISOString().split("T")[0];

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
          const info = mapaDias[iso];
          const bloqueio = mapaBloqueos[iso];

          return (
            <div
              key={idx}
              className={`dia ${bloqueio ? "bloqueado" : ""} ${iso === hojeISO ? "hoje" : ""
                }`}
              onClick={() => {
                if (bloqueio) {
                  setDiaBloqueadoSelecionado(bloqueio);
                  setMostrarModalDesbloquear(true);
                } else {
                  aoSelecionarData(data);
                }
              }}
              title={bloqueio ? `Dia bloqueado: ${bloqueio.motivo || "Sem motivo"}` : ""}
            >
              <span className="numero-dia">{data.getDate()}</span>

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
                  c.horario_inicio === hora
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
                <button type="button" className="btn-cancelardetalhes">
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
          <button className="btn-fechar" onClick={aoFechar}>✕</button>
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


/*MODAL AGENDAR CONSULTA */
function ModalAgendarConsulta({ dataSelecionada, medicos, aoFechar, aoGuardar }) {
  const [form, setForm] = useState({
    id_perfis: "",
    id_medicos: "",
    id_tipo_consultas: "",
    horario_inicio: "",
    horario_fim: "",
    data_consulta: "",
    observacoes: "",
  });

  const [tiposConsulta, setTiposConsulta] = useState([]);
  const [horariosDisponiveis, setHorariosDisponiveis] = useState([]);
  const [horasFim, setHorasFim] = useState([]);

  const [queryPaciente, setQueryPaciente] = useState("");
  const [sugestoesPacientes, setSugestoesPacientes] = useState([]);
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
  const [mostrarModalCriarPaciente, setMostrarModalCriarPaciente] = useState(false);

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  function gerarSlots(inicio, fim, intervalo = 15) {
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
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    // Validar campos obrigatórios
    if (!form.id_medicos) {
      setErro("Selecione um médico");
      return;
    }

    if (!form.horario_inicio) {
      setErro("Selecione a hora de início");
      return;
    }

    if (!form.horario_fim) {
      setErro("Selecione a hora de fim");
      return;
    }

    if (!form.id_tipo_consultas) {
      setErro("Selecione o tipo de consulta");
      return;
    }

    const dataConsulta =
      form.data_consulta || dataSelecionada.toISOString().split("T")[0];

    setCarregando(true);

    try {
      await aoGuardar({
        ...form,
        data_consulta: dataConsulta,
      });
    } catch (err) {
      console.error("Erro ao criar consulta:", err);
      const serverMsg =
        err.response?.data?.mensagem ||
        err.response?.data?.message ||
        err.response?.data?.detalhe ||
        err.message;

      setErro(serverMsg || "Erro ao criar consulta. Tente novamente.");
      setCarregando(false);
    }
  }



  useEffect(() => {
    listarTiposConsulta()
      .then((res) => {
        // Normalizar resposta: aceitar array direto ou objeto com chave previsível
        if (Array.isArray(res)) return setTiposConsulta(res);
        if (res && typeof res === "object") {
          return setTiposConsulta(res.tipos || res.tipos_consulta || res.data || []);
        }
        setTiposConsulta([]);
      })
      .catch(() => setTiposConsulta([]));

    listarTiposMarcacao().catch(() => { });
  }, []);

  useEffect(() => {
    if (!form.id_medicos) {
      setHorariosDisponiveis([]);
      setHorasFim([]);
      return;
    }

    const dataIso =
      form.data_consulta || dataSelecionada.toISOString().split("T")[0];

    listarHorariosPontuais(form.id_medicos)
      .then((horarios) => {
        // Se não há horários para esse médico, gerar slots padrão
        if (!horarios || horarios.length === 0) {
          const slotsDefault = gerarSlots("09:30", "19:30", 15);
          setHorariosDisponiveis(slotsDefault);
          return;
        }

        const horariosParaData = horarios.filter((h) => {
          const dataHorario = h.data || h.data_consulta || "";
          return dataHorario === dataIso;
        });

        // Se há horários para essa data específica
        if (horariosParaData.length > 0) {
          const slots = horariosParaData.flatMap((h) =>
            gerarSlots(h.horario_inicio, h.horario_fim, 15)
          );
          setHorariosDisponiveis(slots);
        } else {
          // Se não há horários para essa data, usar todos disponíveis
          const slots = horarios.flatMap((h) =>
            gerarSlots(h.horario_inicio, h.horario_fim, 15)
          );
          setHorariosDisponiveis(slots);
        }
      })
      .catch(() => {
        // Se houver erro, gerar slots padrão
        const slotsDefault = gerarSlots("09:30", "19:30", 15);
        setHorariosDisponiveis(slotsDefault);
        setHorasFim([]);
      });
  }, [form.id_medicos, form.data_consulta, dataSelecionada]);

  // Gerar horas de fim quando a hora de início muda
  useEffect(() => {
    if (!form.horario_inicio) {
      setHorasFim([]);
      return;
    }

    // Gerar horas de fim a partir da hora de início
    const [h, m] = form.horario_inicio.split(":").map(Number);
    let nh = h;
    let nm = m + 15; // começa com 15 minutos depois

    const fimSlots = [];

    // Gerar até 19:30
    while (nh < 19 || (nh === 19 && nm <= 30)) {
      fimSlots.push(
        `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`
      );
      nm += 15;
      if (nm >= 60) {
        nh++;
        nm = 0;
      }
    }

    setHorasFim(fimSlots);
  }, [form.horario_inicio]);

  useEffect(() => {
    if (queryPaciente.length < 3) return setSugestoesPacientes([]);

    pacientesService
      .pesquisar(queryPaciente)
      .then(setSugestoesPacientes)
      .catch(() => setSugestoesPacientes([]));
  }, [queryPaciente]);

  return (
    <div className="modal-overlay">
      <div className="modal modal-agendar">
        <div className="modal-header">
          <h3>Agendar Consulta</h3>
          <button
            type="button"
            className="btn-guardar"
            onClick={() => setMostrarModalCriarPaciente(true)}
          >
            + Criar Paciente
          </button>
        </div>

        {erro && <div className="modal-erro">{erro}</div>}

        <form onSubmit={handleSubmit}>
          <label>Paciente</label>
          <input
            type="text"
            placeholder="Procurar paciente..."
            value={
              pacienteSelecionado ? pacienteSelecionado.nome : queryPaciente
            }
            onChange={(e) => {
              setPacienteSelecionado(null);
              setQueryPaciente(e.target.value);
            }}
            disabled={carregando}
          />

          {sugestoesPacientes.length > 0 && !pacienteSelecionado && (
            <ul className="sugestoes-pacientes">
              {sugestoesPacientes.map((p) => (
                <li
                  key={p.id_perfis}
                  onClick={() => {
                    setPacienteSelecionado(p);
                    setQueryPaciente("");
                    setForm((prev) => ({ ...prev, id_perfis: p.id_perfis }));
                  }}
                >
                  {p.nome}
                </li>
              ))}
            </ul>
          )}

          <label>Data</label>
          <input
            type="date"
            name="data_consulta"
            value={
              form.data_consulta ||
              dataSelecionada.toISOString().split("T")[0]
            }
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                data_consulta: e.target.value,
              }))
            }
            disabled={carregando}
            required
          />

          <label>Médico</label>
          <select
            name="id_medicos"
            value={form.id_medicos}
            onChange={handleChange}
            required
          >
            <option value="">Selecionar médico</option>
            {medicos.map((m) => (
              <option key={m.id_medicos} value={m.id_medicos}>
                {m.nome_med}
              </option>
            ))}
          </select>

          <label>Hora início</label>
          <select
            name="horario_inicio"
            value={form.horario_inicio}
            onChange={handleChange}
            required
            className="time-select"
          >
            <option value="">Selecionar hora</option>
            {horariosDisponiveis.map((hora) => (
              <option key={hora} value={hora}>
                {hora}
              </option>
            ))}
          </select>

          <label>Hora fim</label>
          <select
            name="horario_fim"
            value={form.horario_fim}
            onChange={handleChange}
            required
            className="time-select"
          >
            <option value="">Selecionar hora fim</option>
            {horasFim.map((hora) => (
              <option key={hora} value={hora}>
                {hora}
              </option>
            ))}
          </select>

          <label>Tipo de Consulta</label>
          <select
            name="id_tipo_consultas"
            value={form.id_tipo_consultas}
            onChange={handleChange}
            required
          >
            <option value="">Escolha o tipo de consulta</option>
            {tiposConsulta.map((t) => (
              <option key={t.id_tipo_consultas} value={t.id_tipo_consultas}>
                {t.designacao}
              </option>
            ))}
          </select>

          <label>Observações</label>
          <textarea
            name="observacoes"
            value={form.observacoes}
            onChange={handleChange}
          />

          <div className="modal-acoes">
            <button type="button" className="btn-cancelar" onClick={aoFechar}>
              Cancelar
            </button>
            <button type="submit" className="btn-guardar">
              Guardar
            </button>
          </div>
        </form>
      </div>
      {/* 🔽 AQUI ESTAVA A FALTAR */}
      {mostrarModalCriarPaciente && (
        <ModalCriarPaciente
          aoFechar={() => setMostrarModalCriarPaciente(false)}
          aoGuardar={async (dados) => {
            const pacienteCriado = await pacientesService.criar(dados);

            setMostrarModalCriarPaciente(false);
            setPacienteSelecionado(pacienteCriado);

            setForm((prev) => ({
              ...prev,
              id_perfis: pacienteCriado.id_perfis,
            }));
          }}
        />
      )}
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

  const [mostrarModalDesbloquear, setMostrarModalDesbloquear] = useState(false);
  const [diaBloqueadoSelecionado, setDiaBloqueadoSelecionado] = useState(null);

  const [mostrarModalAgendar, setMostrarModalAgendar] = useState(false);
  const [mostrarModalBloquear, setMostrarModalBloquear] = useState(false);

  const [consultaSelecionada, setConsultaSelecionada] = useState(null);
  const [mostrarModalDetalhes, setMostrarModalDetalhes] = useState(false);
  const [consultasPorDiaMapa, setConsultasPorDiaMapa] = useState({});



  useEffect(() => {
    listarMedicos().then(setMedicos).catch(() => setMedicos([]));

    // Carregar dias bloqueados
    listarDiasBloqueados()
      .then(setDiasBloqueados)
      .catch(() => setDiasBloqueados([]));
  }, []);

  useEffect(() => {
    const ano = dataSelecionada.getFullYear();
    const mes = String(dataSelecionada.getMonth() + 1).padStart(2, "0");

    obterAgendaMensal({
      ano,
      mes,
      id_medicos:
        medicoSelecionado !== "todos" ? medicoSelecionado : undefined,
    }).then((res) => {
      console.log("AGENDA MENSAL (BACKEND):", res);
      setAgendaMensal(res);
    });
  }, [dataSelecionada, medicoSelecionado]);


  useEffect(() => {
    const data = dataSelecionada.toISOString().split("T")[0];

    obterConsultasPorDia({
      data,
      id_medicos:
        medicoSelecionado !== "todos" ? medicoSelecionado : undefined,
    }).then((res) => {
      const filtradas = res.filter((c) => c.Perfi);

      setConsultas(filtradas);

      setConsultasPorDiaMapa((prev) => ({
        ...prev,
        [data]: filtradas,
      }));
    });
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
              <button
                className="btn-bloquear-dia"
                onClick={() => setMostrarModalBloquear(true)}
              >
                🔒 Bloquear dia
              </button>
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

                <span className={`estado ${c.estado}`}>
                  {c.estado}
                </span>

                <button
                  className="btn-ver-mais"
                  onClick={() => {
                    setConsultaSelecionada(c);
                    setMostrarModalDetalhes(true);
                  }}
                >
                  Ver mais
                </button>
              </div>
            ))}
          </aside>
        </div>

        {mostrarModalAgendar && (
          <ModalAgendarConsulta
            dataSelecionada={dataSelecionada}
            medicos={medicos}
            aoFechar={() => setMostrarModalAgendar(false)}
            aoGuardar={async (payload) => {
              await criarConsulta({
                id_perfis: payload.id_perfis ?? null,
                id_medicos: payload.id_medicos,
                id_tipo_marcacao: 1,
                id_tipo_consultas: payload.id_tipo_consultas,
                data_consulta: payload.data_consulta,
                horario_inicio: payload.horario_inicio + ":00",
                horario_fim: payload.horario_fim + ":00",
                observacoes: payload.observacoes,
              });

              setMostrarModalAgendar(false);

              const data = dataSelecionada.toISOString().split("T")[0];
              obterConsultasPorDia({ data }).then(setConsultas);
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
      </div>
    </div>
  );
}
