import React, { useState, useEffect } from 'react';
import { FaChevronDown, FaChevronLeft } from 'react-icons/fa';
import "../../styles/agendaPaciente.css";
import { obterMatrizCalendario } from "../../utils/CalendarioUtils";
import { api } from "../../services/api";

/*CALENDÁRIO MENSAL*/
function CalendarioMensal({
  dataSelecionada,
  consultasPorDiaMapa,
  aoSelecionarData,
  diasBloqueados
}) {
  const ano = dataSelecionada.getFullYear();
  const mes = dataSelecionada.getMonth();
  const matriz = obterMatrizCalendario(ano, mes);

  // Criar mapa de dias bloqueados
  const mapaBloqueos = {};
  diasBloqueados.forEach((d) => {
    if (d.data) {
      mapaBloqueos[d.data] = d;
    }
  });

  console.log("Mapa de bloqueios mensal:", mapaBloqueos); 

  const hojeISO = new Date().toISOString().split("T")[0];
  const diaSelecionadoISO = dataSelecionada.toISOString().split("T")[0];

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
          const temConsulta = consultasPorDiaMapa[iso] && consultasPorDiaMapa[iso].length > 0;
          const estaSelecionado = iso === diaSelecionadoISO;
          const outroMes = data.outroMes === true;

          console.log(`Dia ${iso}: bloqueio =`, bloqueio); 

          return (
            <div
              key={idx}
              className={`dia ${bloqueio ? "bloqueado" : ""} ${iso === hojeISO ? "hoje" : ""} ${estaSelecionado ? "selecionado" : ""} ${outroMes ? "outro-mes" : ""}`}
              onClick={() => {
                if (!bloqueio && !outroMes) {
                  aoSelecionarData(data);
                }
              }}
              title={bloqueio ? `${bloqueio.motivo}` : ""}
            >
              <span className="numero-dia">{data.getDate()}</span>

              {iso === hojeISO && !bloqueio && !outroMes && (
                <div className="marcador-hoje"></div>
              )}

              {temConsulta && !bloqueio && !outroMes && (
                <div className="marcador-consulta"></div>
              )}

              {bloqueio && !outroMes && (
                <div className="etiqueta-bloqueio">{bloqueio.motivo}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/*CALENDÁRIO SEMANAL*/
function CalendarioSemanal({ dataSelecionada, consultas, diasBloqueados = [], aoMudarSemana, abrirDetalhesConsulta }) {
  // Calcular início da semana (domingo)
  const inicioSemana = new Date(dataSelecionada);
  const diaSemana = inicioSemana.getDay(); 
  inicioSemana.setDate(inicioSemana.getDate() - diaSemana); 

  const fimSemana = new Date(inicioSemana);
  fimSemana.setDate(inicioSemana.getDate() + 6); 

  // Gerar array com todos os 7 dias da semana (domingo a sábado)
  const diasSemana = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicioSemana);
    d.setDate(inicioSemana.getDate() + i);
    return d;
  });

  const irSemanaAnterior = () => {
    const novaData = new Date(dataSelecionada);
    novaData.setDate(novaData.getDate() - 7);
    aoMudarSemana(novaData);
  };

  const irProximaSemana = () => {
    const novaData = new Date(dataSelecionada);
    novaData.setDate(novaData.getDate() + 7);
    aoMudarSemana(novaData);
  };

  const mapaBloqueos = {};
  diasBloqueados.forEach((d) => {
    if (d.data) {
      mapaBloqueos[d.data] = d;
    }
  });

  console.log("Mapa de bloqueios semanal:", mapaBloqueos);

  // Gerar linhas de tempo a cada 15 minutos
  const horasReferencia = [];
  let h = 9, m = 30;
  while (h < 19 || (h === 19 && m === 0)) {
    const minutosTotais = h * 60 + m;
    horasReferencia.push({ 
      hora: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, 
      minutos: minutosTotais 
    });
    m += 15;
    if (m === 60) {
      h++;
      m = 0;
    }
  }

  const minutosInicio = 9 * 60 + 30; 
  const alturaSlot = 40; 

  // Calcular posição da linha de hora atual
  const agora = new Date();
  const horaAtual = agora.getHours();
  const minutoAtual = agora.getMinutes();
  const minutosAtuais = horaAtual * 60 + minutoAtual;
  const dentroHorario = minutosAtuais >= minutosInicio && minutosAtuais < (19 * 60); 
  const posicaoLinhaAtual = dentroHorario ? ((minutosAtuais - minutosInicio) / 15) * alturaSlot : null;
  const horaAtualFormatada = `${String(horaAtual).padStart(2, '0')}:${String(minutoAtual).padStart(2, '0')}`;

  // Calcular posição e altura para cada consulta
  const calcularPosicaoConsulta = (horaInicio, duracao) => {
    const [hI, mI] = horaInicio.split(':').map(Number);
    const minutosConsulta = hI * 60 + mI;
    const offsetMinutos = minutosConsulta - minutosInicio;
    const top = (offsetMinutos / 15) * alturaSlot;
    const numCelulas = (duracao / 15) + 1;
    const altura = numCelulas * alturaSlot;
    return { top, altura };
  };

  console.log("Consultas no calendário semanal:", consultas);

  return (
    <div className="calendario-semanal">
      <div className="navegacao-semanal">
        <button className="btn-semana" onClick={irSemanaAnterior}>
          ‹
        </button>
        <span className="periodo-semanal">
          {inicioSemana.getDate()} de {inicioSemana.toLocaleDateString("pt-PT", { month: "long" })} - {fimSemana.getDate()} de {fimSemana.toLocaleDateString("pt-PT", { month: "long" })} de {fimSemana.getFullYear()}
        </span>
        <button className="btn-semana" onClick={irProximaSemana}>
          ›
        </button>
      </div>

      <div className="cabecalho">
        <div className="col-hora">Hora</div>
        {diasSemana.map((dia) => {
          const iso = dia.toISOString().split("T")[0];
          const bloqueio = mapaBloqueos[iso];
          const hoje = new Date().toISOString().split("T")[0];
          const ehHoje = iso === hoje;

          console.log(`Dia semanal ${iso}: bloqueio =`, bloqueio); 

          return (
            <div
              key={dia.toISOString()}
              className={`col-dia ${bloqueio ? "dia-bloqueado" : ""} ${ehHoje ? "dia-hoje" : ""}`}
              title={bloqueio ? `${bloqueio.motivo}` : ""}
            >
              <div className="info-dia">
                <span className="dia-semana">
                  {dia.toLocaleDateString("pt-PT", { weekday: "short" })}
                </span>
                <span className="numero-dia-cabecalho">{dia.getDate()}</span>
              </div>
              {bloqueio && <div className="icone-bloqueio">{bloqueio.motivo}</div>}
            </div>
          );
        })}
      </div>

      <div className="corpo-scroll">
        <div className="grid-semanal">
          {/* Linha de hora atual - atravessa toda a semana */}
          {posicaoLinhaAtual !== null && (
            <div 
              className="linha-hora-atual-global"
              style={{ top: `${posicaoLinhaAtual}px` }}
            >
              <span className="etiqueta-hora-atual">{horaAtualFormatada}</span>
              <div className="linha-hora-atual-base"></div>
            </div>
          )}

          {/* Coluna de horas */}
          <div className="coluna-horas">
            {horasReferencia.map((ref) => (
              <div key={ref.hora} className="linha-tempo" style={{ height: `${alturaSlot}px` }}>
                <span className="etiqueta-hora">{ref.hora}</span>
              </div>
            ))}
          </div>

          {/* Colunas de dias */}
          {diasSemana.map((dia, index) => {
            const iso = dia.toISOString().split("T")[0];
            const bloqueio = mapaBloqueos[iso];
            const consultasDia = consultas.filter((c) => c.data_consulta === iso);
            const hoje = new Date().toISOString().split("T")[0];
            const ehHoje = iso === hoje;

            return (
              <div
                key={dia.toISOString()}
                className={`coluna-dia ${bloqueio ? "bloqueada" : ""} ${ehHoje ? "coluna-hoje" : ""}`}
                style={ehHoje ? { '--linha-hora-pos': `${posicaoLinhaAtual}px` } : {}}
              >
                {/* Linhas de fundo a cada 15 minutos */}
                {horasReferencia.map((ref) => (
                  <div key={ref.hora} className="linha-guia" style={{ height: `${alturaSlot}px` }} />
                ))}

                {/* Consultas posicionadas absolutamente */}
                {consultasDia.map((consulta) => {
                  const horaInicio = consulta.horario_inicio?.substring(0, 5);
                  const duracao = consulta.TipoConsulta?.duracao || 30;
                  
                  // Calcular horário fim
                  const [hI, mI] = horaInicio.split(':').map(Number);
                  const totalMinutos = hI * 60 + mI + duracao;
                  const hF = Math.floor(totalMinutos / 60);
                  const mF = totalMinutos % 60;
                  const horaFim = `${String(hF).padStart(2, '0')}:${String(mF).padStart(2, '0')}`;

                  const { top, altura } = calcularPosicaoConsulta(horaInicio, duracao);

                  return (
                    <div
                      key={consulta.id}
                      className="bloco-consulta-continuo"
                      style={{
                        top: `${top}px`,
                        height: `${altura}px`,
                      }}
                      onClick={() => abrirDetalhesConsulta(consulta)}
                    >
                      <strong>{horaInicio} - {horaFim}</strong>
                      <span>{consulta.TipoConsulta?.designacao || "Consulta"}</span>
                      <button className="btn-ver-mais-consulta">Ver mais</button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/*COMPONENTE PRINCIPAL*/
function AgendaPaciente() {
  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [vista, setVista] = useState("mensal");
  const [consultas, setConsultas] = useState([]);
  const [consultasPorDiaMapa, setConsultasPorDiaMapa] = useState({});
  const [diasBloqueados, setDiasBloqueados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mostrarMenuMes, setMostrarMenuMes] = useState(false);
  const [consultaSelecionada, setConsultaSelecionada] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);

  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const anos = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);

  // Buscar consultas do paciente
  useEffect(() => {
    fetchConsultasPaciente();
    fetchDiasBloqueados();
  }, []);

  const fetchConsultasPaciente = async () => {
    try {
      setLoading(true);
      
      const response = await api.get(`/consultas/paciente`);
      console.log("Resposta API consultas:", response.data);
      setConsultas(response.data.consultas || []);

      // Criar mapa de consultas por dia
      const mapa = {};
      (response.data.consultas || []).forEach((c) => {
        if (!mapa[c.data_consulta]) {
          mapa[c.data_consulta] = [];
        }
        mapa[c.data_consulta].push(c);
      });
      console.log("Mapa de consultas por dia:", mapa);
      setConsultasPorDiaMapa(mapa);
    } catch (error) {
      console.error("Erro ao buscar consultas:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDiasBloqueados = async () => {
    console.log("Tentando buscar dias bloqueados...");
    try {
      const response = await api.get('/dias-bloqueados');
      console.log("Resposta recebida para dias bloqueados:", response);
      console.log("Dias bloqueados recebidos:", response.data.dias);
      setDiasBloqueados(response.data.dias || []);
    } catch (error) {
      console.error("Erro ao buscar dias bloqueados:", error); 
      console.error("Detalhes do erro:", error.response);
    }
  };

  console.log("Estado diasBloqueados:", diasBloqueados); 

  const consultasDoDia = consultasPorDiaMapa[dataSelecionada.toISOString().split("T")[0]] || [];

  const abrirDetalhesConsulta = (consulta) => {
    setConsultaSelecionada(consulta);
    setMostrarModal(true);
  };

  return (
    <div className="agenda-page">
      <div className="agenda-wrapper">
        <div className="agenda-header">
          <div className="agenda-titulo">
            <h1>Agenda</h1>

            <div className="seletor-mes-container">
              <button
                className="agenda-mes"
                onClick={() => setMostrarMenuMes(!mostrarMenuMes)}
              >
                {dataSelecionada.toLocaleDateString("pt-PT", {
                  month: "long",
                  year: "numeric",
                })}
                <FaChevronDown className="seta-mes" />
              </button>

              {mostrarMenuMes && (
                <div className="menu-mes-ano">
                  <div className="menu-header">
                    <button 
                      className="btn-ano"
                      onClick={() => {
                        const novaData = new Date(dataSelecionada);
                        const novoAno = novaData.getFullYear() - 1;
                        if (novoAno >= 2026) {
                          novaData.setFullYear(novoAno);
                          setDataSelecionada(novaData);
                        }
                      }}
                      disabled={dataSelecionada.getFullYear() <= 2026}
                    >
                      ◀
                    </button>
                    <span className="ano-atual">{dataSelecionada.getFullYear()}</span>
                    <button 
                      className="btn-ano"
                      onClick={() => {
                        const novaData = new Date(dataSelecionada);
                        novaData.setFullYear(novaData.getFullYear() + 1);
                        setDataSelecionada(novaData);
                      }}
                    >
                      ▶
                    </button>
                  </div>
                  
                  <div className="meses-grid">
                    {meses.map((mes, index) => (
                      <button
                        key={index}
                        className={`mes-item ${dataSelecionada.getMonth() === index ? 'selecionado' : ''}`}
                        onClick={() => {
                          const novaData = new Date(dataSelecionada);
                          novaData.setMonth(index);
                          setDataSelecionada(novaData);
                          setMostrarMenuMes(false);
                        }}
                      >
                        {mes}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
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
          </div>
        </div>

        <div className="agenda-layout">
          {vista === "mensal" && (
            <>
              <div className="agenda-calendario">
                <CalendarioMensal
                  dataSelecionada={dataSelecionada}
                  consultasPorDiaMapa={consultasPorDiaMapa}
                  aoSelecionarData={setDataSelecionada}
                  diasBloqueados={diasBloqueados}
                />
                <div className="legenda-calendario">
                  <div className="legenda-item">
                    <span className="legenda-bolinha dia-atual"></span>
                    <span>Dia atual</span>
                  </div>
                  <div className="legenda-item">
                    <span className="legenda-traco consulta-marcada"></span>
                    <span>Consulta Marcada</span>
                  </div>
                </div>
              </div>

              <aside className="painel-consultas">
            <h3>Consultas</h3>
            <span className="data-consultas">
              {dataSelecionada.toLocaleDateString("pt-PT")}
            </span>

            {consultasDoDia.length === 0 && (
              <p className="sem-consultas">
                Sem consultas para visualizar
              </p>
            )}

            {consultasDoDia.map((c) => (
              <div key={c.id_consultas} className="consulta-card">
                <div className="hora">
                  <strong>Hora: {c.horario_inicio}</strong>
                </div>

                <div className="nome-medico">
                  Médico: <b>{c.Medico?.nome_med ?? "—"}</b>
                </div>

                <div className="tipo-consulta">
                  {c.TipoConsulta?.designacao ?? "—"}
                </div>

                <span 
                  className="ver-mais-link"
                  onClick={() => {
                    setConsultaSelecionada(c);
                    setMostrarModal(true);
                  }}
                >
                  Ver mais
                </span>

                <span className={`estado ${c.estado}`}>
                  {c.estado}
                </span>
              </div>
            ))}
          </aside>
            </>
          )}

          {vista === "semanal" && (
            <div className="agenda-calendario-semanal-completo">
              <CalendarioSemanal
                dataSelecionada={dataSelecionada}
                consultas={consultas}
                diasBloqueados={diasBloqueados}
                aoMudarSemana={setDataSelecionada}
                abrirDetalhesConsulta={abrirDetalhesConsulta}
              />
            </div>
          )}
        </div>
      </div>

      {/* Drawer de detalhes da consulta */}
      {mostrarModal && consultaSelecionada && (
        <>
          <div className="drawer-overlay" onClick={() => setMostrarModal(false)}></div>
          <div className="drawer-lateral">
            <div className="drawer-header">
              <h3>Informação da consulta</h3>
              <button className="btn-fechar-drawer" onClick={() => setMostrarModal(false)}>
                ✕
              </button>
            </div>
            
            <div className="modal-info-group">
              <label>Dia</label>
              <input 
                type="text" 
                value={new Date(consultaSelecionada.data_consulta).toLocaleDateString("pt-PT", {
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                })} 
                readOnly 
              />
            </div>

            <div className="modal-info-group">
              <label>Hora</label>
              <input 
                type="text" 
                value={`${consultaSelecionada.horario_inicio} - ${consultaSelecionada.horario_fim}`} 
                readOnly 
              />
            </div>

            <div className="modal-info-group">
              <label>Médico/a</label>
              <input 
                type="text" 
                value={consultaSelecionada.Medico?.nome_med ?? "—"} 
                readOnly 
              />
            </div>

            <div className="modal-info-group">
              <label>Tipo de consulta</label>
              <input 
                type="text" 
                value={consultaSelecionada.TipoConsulta?.designacao ?? "—"} 
                readOnly 
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AgendaPaciente;