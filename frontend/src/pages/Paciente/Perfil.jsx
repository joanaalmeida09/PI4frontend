import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';
import { IoMdDownload } from "react-icons/io";
import { api } from '../../services/api';
import '../../styles/perfil.css';

const HistoricoDeclaracoes = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);

  const [exames, setExames] = useState([]);
  const [planos, setPlanos] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [declaracoes, setDeclaracoes] = useState([]);
  const [dadosPessoais, setDadosPessoais] = useState(null);

  const [activeTab, setActiveTab] = useState('perfil');

  useEffect(() => {
    fetchDadosPessoais();

    let perfilId = location.state?.id_perfis;

    if (!perfilId) {
      const utilizador = JSON.parse(localStorage.getItem("utilizador"));
      perfilId = utilizador?.id_perfis;
    }

    if (!perfilId) {
      console.warn("Nenhum ID de perfil fornecido em HistoricoDeclaracoes.");
      return;
    }

    setIdPerfis(perfilId);
    fetchHistorico(perfilId);
    fetchExames(perfilId);
    fetchPlanos(perfilId);
    fetchDeclaracoes(perfilId);
  }, [location.state]);

  const decodeUTF8 = (text) => {
    if (!text) return '';

    try {
      return decodeURIComponent(escape(text));
    } catch {
      return text;
    }
  };
  const downloadExame = async (id_exames_clinicos, nome_ficheiro) => {
    try {
      const response = await api.get(`/exames-clinicos/download/${id_exames_clinicos}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', nome_ficheiro);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao descarregar exame:', error);
      alert('Erro ao descarregar o documento');
    }
  };

  const downloadPlano = async (id_planos_tratamento, nome_plano) => {
    try {
      const response = await api.get(`/planos-tratamento/download/${id_planos_tratamento}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${nome_plano}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao descarregar plano:', error);
      alert('Erro ao descarregar o documento');
    }
  };

  const downloadDeclaracao = async (id_documentos, titulo) => {
    try {
      const response = await api.get(`/consultas/download-documento/${id_documentos}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${titulo}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao descarregar declaração:', error);
      alert('Erro ao descarregar o documento');
    }
  };
  const fetchDadosPessoais = async () => {
    setLoading(true);
    try {
      const response = await api.get('/pacientes/meu-perfil');
      setDadosPessoais(response.data.paciente);
    } catch (error) {
      console.error("Erro ao buscar dados pessoais:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistorico = async (id) => {
    setLoading(true);
    try {
      const response = await api.get(`/historico-medico/${id}`);

      setHistorico(response.data ? [response.data] : []);
    } catch (error) {
      console.error("Erro ao buscar historico:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchExames = async (id) => {
    try {
      console.log("🔍 Buscando exames para id_perfis:", id);
      const res = await api.get(`/exames-clinicos/${id}`);
      console.log("📦 RESPOSTA Exames:", res.data);
      console.log("📋 Array de exames:", res.data.exames);
      setExames(res.data.exames || []);
    } catch (err) {
      console.error("❌ Erro ao buscar exames:", err);
      console.error("Detalhes:", err.response?.data);
    }
  };

  const fetchPlanos = async (id) => {
    try {
      const res = await api.get(`/planos-tratamento/paciente/${id}`);
      console.log("📦 RESPOSTA Planos:", res.data);
      setPlanos(res.data.planos || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDeclaracoes = async (id) => {
    try {
      console.log("🔍 Buscando declarações para id_perfis:", id);
      const res = await api.get(`/consultas/paciente/${id}/documentos`);
      console.log("📦 RESPOSTA Declarações COMPLETA:", res);
      console.log("📦 RESPOSTA Declarações data:", res.data);
      console.log("📋 Array de documentos:", res.data.documentos);
      console.log("📊 Quantidade de documentos:", res.data.documentos?.length || 0);
      setDeclaracoes(res.data.documentos || []);
    } catch (err) {
      console.error("❌ Erro ao buscar declarações:", err);
      console.error("❌ Detalhes do erro:", err.response?.data);
      console.error("❌ Status do erro:", err.response?.status);
    }
  };

  const handleNext = () => {
    navigate('/backoffice/pacientes/criar/dependentes', {
      state: {
        id_perfis: idPerfis,
        nome: nomePaciente
      }
    });
  };

  return (
    <div className="perfil-banner">
      <div className="perfil-container">

        <div className="perfil-form-card">

          <div className="perfil-titulo-card">Perfil</div>

          {/* TABS */}
          <div className="perfil-tabs-container">
            <div
              className={`perfil-tab ${activeTab === 'perfil' ? 'active' : ''}`}
              onClick={() => setActiveTab('perfil')}
            >
              Dados Pessoais
            </div>

            <div
              className={`perfil-tab ${activeTab === 'historico' ? 'active' : ''}`}
              onClick={() => setActiveTab('historico')}
            >
              Histórico Médico Geral
            </div>

            <div
              className={`perfil-tab ${activeTab === 'exames' ? 'active' : ''}`}
              onClick={() => setActiveTab('exames')}
            >
              Exames Clínicos
            </div>

            <div
              className={`perfil-tab ${activeTab === 'planos' ? 'active' : ''}`}
              onClick={() => setActiveTab('planos')}
            >
              Planos de Tratamento
            </div>

            <div
              className={`perfil-tab ${activeTab === 'declaracoes' ? 'active' : ''}`}
              onClick={() => setActiveTab('declaracoes')}
            >
              Declarações
            </div>
          </div>

          {/* CONTEÚDO */}
          <div className="perfil-content">
            <div className='dados-pessoais-content'>

              {/* PERFIL */}
              {activeTab === 'perfil' && (
                <>
                  {loading ? (
                    <p>A carregar dados pessoais...</p>
                  ) : dadosPessoais ? (
                    <div className="perfil-dados-grid">

                      <div className="perfil-dado">
                        <span className="perfil-label">Nome Completo</span>
                        <span className="perfil-valor">{dadosPessoais.nome}</span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Data de Nascimento</span>
                        <span className="perfil-valor">
                          {dadosPessoais.data_nasc
                            ? new Date(dadosPessoais.data_nasc).toLocaleDateString('pt-PT')
                            : '—'}
                        </span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Estado Civil</span>
                        <span className="perfil-valor">
                          {dadosPessoais.EstadoCivil?.designacao || '—'}
                        </span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Nº Utente</span>
                        <span className="perfil-valor">{dadosPessoais.n_utente || '—'}</span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Género</span>
                        <span className="perfil-valor">
                          {dadosPessoais.Genero?.designacao || '—'}
                        </span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Profissão</span>
                        <span className="perfil-valor">{dadosPessoais.profissao || '—'}</span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">NIF</span>
                        <span className="perfil-valor">{dadosPessoais.nif || '—'}</span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Telefone</span>
                        <span className="perfil-valor">{dadosPessoais.contacto_tel || '—'}</span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Email</span>
                        <span className="perfil-valor">
                          {dadosPessoais.Utilizador?.email || '—'}
                        </span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Endereço</span>
                        <span className="perfil-valor">{dadosPessoais.morada || '—'}</span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Código Postal</span>
                        <span className="perfil-valor">{dadosPessoais.cod_postal || '—'}</span>
                      </div>

                      <div className="perfil-dado">
                        <span className="perfil-label">Subsistemas de Saúde</span>
                        <span className="perfil-valor">
                          {dadosPessoais.SubsistemaSaude?.designacao || 'Nenhum'}
                        </span>
                      </div>

                    </div>
                  ) : (
                    <div className="perfil-empty-state">
                      <p>Sem registo de dados pessoais</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* HISTÓRICO */}
            {activeTab === 'historico' && (
              <div className="perfil-scroll-area">
                {historico.length > 0 ? (
                  historico.map((hist) => (
                    <div
                      key={hist.id_historicos_medicos}
                      className="perfil-dados-grid"
                    >
                      <div className="perfil-itens">
                        <span className="perfil-label" >Condições de Saúde</span>
                        <span className="item-historico">
                          {hist.condicoes_saude || "Sem Registo"}
                        </span>
                      </div>

                      <div className="perfil-itens">
                        <span className="perfil-label">Medicamentos</span>
                        <span className="item-historico">
                          {hist.medicamentos || "Sem Registo"}
                        </span>
                      </div>

                      <div className="perfil-itens">
                        <span className="perfil-label">Alergias</span>
                        <span className="item-historico">
                          {hist.alergias || "Sem Registo"}
                        </span>
                      </div>

                      <div className="perfil-itens">
                        <span className="perfil-label">Cirurgias Anteriores</span>
                        <span className="item-historico">
                          {hist.cirurgias_ant || "Sem Registo"}
                        </span>
                      </div>

                      <div className="perfil-itens">
                        <span className="perfil-label">Internamentos</span>
                        <span className="item-historico">
                          {hist.internamentos || "Sem Registo"}
                        </span>
                      </div>

                      <div className="perfil-itens">
                        <span className="perfil-label">Gravidez</span>
                        <span className="item-historico">
                          {hist.gravidez === true
                            ? "Sim"
                            : hist.gravidez === false
                              ? "Não"
                              : "Sem Registo"}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="perfil-empty-state">
                    <p>Sem registo de histórico médico geral</p>
                  </div>
                )}
              </div>
            )}

            {/* EXAMES */}
            {activeTab === 'exames' && (
              <div className="perfil-scroll-area">
                {exames.length > 0 ? (
                  exames.map((exame) => (
                    <div key={exame.id_exames_clinicos} className="perfil-consulta-card">
                      <div className='container-exames'>
                        <div>
                          <h3 title={decodeUTF8(exame.nome_ficheiro)}>
                            {decodeUTF8(exame.nome_ficheiro)}
                          </h3>
                          <p>
                            <strong>Tipo:</strong> {exame.tipo_exame || '—'}
                          </p>
                          <p>
                            <strong>Data:</strong>{' '}
                            {exame.data_upload
                              ? new Date(exame.data_upload).toLocaleDateString('pt-PT')
                              : '—'}
                          </p>
                          <p>
                            <strong>Médico:</strong>{' '}
                            {exame.Utilizadore?.Medico?.nome_med ? `Dr. ${exame.Utilizadore.Medico.nome_med}` : '—'}
                          </p>
                        </div>
                        {exame.ficheiro_url && (
                          <div className='button-descarregar'>
                            <button
                              onClick={() => downloadExame(exame.id_exames_clinicos, exame.nome_ficheiro)}
                              className="perfil-download-link"
                              style={{
                                background: 'linear-gradient(to right, #907041, #A68A68)',
                                color: '#fff',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'inline-block',
                                marginTop: '10px',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                marginBottom: '10px',
                                marginRight: '20px',
                                display: 'flex'
                              }}
                            >
                              <div className='container-icon'>
                                <IoMdDownload color="#fff" size={16} />
                              </div>
                              Descarregar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="perfil-empty-state">
                    <p>Sem registo de exames clínicos</p>
                  </div>
                )}
              </div>
            )}

            {/* PLANOS */}
            {activeTab === 'planos' && (
              <div className="perfil-scroll-area">
                {planos.length > 0 ? (
                  planos.map((plano) => (
                    <div key={plano.id_planos_tratamento} className="perfil-consulta-card">
                      <div className='container-exames'>
                        <div>
                          <h3>{plano.nome_plano}</h3>
                          <p>
                            <strong>Data:</strong>{' '}
                            {plano.data_criacao
                              ? new Date(plano.data_criacao).toLocaleDateString('pt-PT')
                              : '—'}
                          </p>
                          <p>
                            <strong>Médico:</strong>{' '}
                            {plano.Utilizadore?.Medico?.nome_med ? `Dr. ${plano.Utilizadore.Medico.nome_med}` : '—'}
                          </p>
                        </div>
                        {plano.ficheiro_url && (
                          <div className='button-descarregar'>
                            <button
                              onClick={() => downloadPlano(plano.id_planos_tratamento, plano.nome_plano)}
                              className="perfil-download-link"
                              style={{
                                background: 'linear-gradient(to right, #907041, #A68A68)',
                                color: '#fff',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'inline-block',
                                marginTop: '10px',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                marginRight: '20px',
                                display: 'flex'
                              }}
                            >
                              <div className='container-icon'>
                                <IoMdDownload color="#fff" size={16} />
                              </div>
                              Descarregar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                  ))
                ) : (
                  <div className="perfil-empty-state">
                    <p>Sem registo de planos de tratamento</p>
                  </div>
                )}
              </div>
            )}
            {/* DECLARAÇÕES */}
            {activeTab === 'declaracoes' && (
              <div className="perfil-scroll-area">
                {declaracoes.length > 0 ? (
                  declaracoes.map((declaracao) => (
                    <div
                      key={declaracao.id_documentos}
                      className="perfil-consulta-card"
                    >
                      <div className='container-exames'>
                        <div>
                          <h3>{declaracao.titulo || 'Declaração'}</h3>

                          <p>
                            <strong>Médico:</strong>{' '}
                            {declaracao.Consulta?.Medico?.nome_med || '—'}
                          </p>

                          <p>
                            <strong>Tipo:</strong>{' '}
                            {declaracao.TipoDocumento?.designacao || '—'}
                          </p>

                          <p>
                            <strong>Data da Consulta:</strong>{' '}
                            {declaracao.Consulta?.data_consulta
                              ? new Date(declaracao.Consulta.data_consulta).toLocaleDateString('pt-PT')
                              : '—'}
                          </p>

                          <p>
                            <strong>Horário:</strong>{' '}
                            {declaracao.Consulta?.horario_inicio?.slice(0, 5) || '—'} -{' '}
                            {declaracao.Consulta?.horario_fim?.slice(0, 5) || '—'}
                          </p>
                        </div>
                        {declaracao.url && (
                          <div className='button-descarregar'>
                            <button
                              onClick={() => downloadDeclaracao(declaracao.id_documentos, declaracao.titulo)}
                              className="perfil-download-link"
                              style={{
                                background: 'linear-gradient(to right, #907041, #A68A68)',
                                color: '#fff',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'inline-block',
                                marginTop: '10px',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                marginRight: '20px',
                                display: 'flex'
                              }}
                            >
                              <div className='container-icon'>
                                <IoMdDownload color="#fff" size={16} />
                              </div>
                              Descarregar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="perfil-empty-state">
                    <p>Sem registo de declarações</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div >
  );
}

export default HistoricoDeclaracoes;