import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';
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

    let id = location.state?.id_perfis;

    if (!id) {
      const utilizador = JSON.parse(localStorage.getItem("utilizador"));
      id = utilizador?.id_perfis;
    }

    if (!id) {
      console.warn("Nenhum ID de perfil fornecido em HistoricoDeclaracoes.");
      return;
    }

    setIdPerfis(id);
    fetchHistorico(id);
    fetchExames(id);
    fetchPlanos(id);
    fetchDeclaracoes(id);

  }, [location.state]);

  const decodeUTF8 = (text) => {
    if (!text) return '';

    try {
      return decodeURIComponent(escape(text));
    } catch {
      return text;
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
      const res = await api.get(`/exames-clinicos/${id}`);
      console.log("📦 RESPOSTA Exames:", res.data);
      setExames(res.data.exames || []);
    } catch (err) {
      console.error(err);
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
      const res = await api.get(`/consentimentos/${id}/documento`);
      console.log("📦 RESPOSTA Planos:", res.data);
      setDeclaracoes(res.data.declaracoes || []);
    } catch (err) {
      console.error(err);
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
              <>
                {historico.length > 0 ? (
                  historico.map((historico) => (
                    <div key={historico.id_consultas} className="perfil-consulta-card">
                      <div className='perfil-itens'>
                        <h4>Condições de Saúde</h4>
                        <span className='item-historico'>{historico.condicoes_saude || "Sem Registo"} </span>
                      </div>
                      <div className='perfil-itens'>
                        <h4>Medicamentos</h4>
                        <span className='item-historico'>{historico.medicamentos || "Sem Registo"} </span>
                      </div >
                      <div className='perfil-itens'>
                        <h4>Alergias</h4>
                        <span className='item-historico'>{historico.alergias} </span>
                      </div>
                      <div className='perfil-itens'>
                        <h4>Cirurgias Anteriores</h4>
                        <span className='item-historico'>{historico.cirurgias_ant} </span>
                      </div>
                      <div className='perfil-itens'>
                        <h4>Internamentos</h4>
                        <span className='item-historico'>{historico.internamentos} </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="perfil-empty-state">
                    <p>Sem registo de presenças ou atestados médicos</p>
                  </div>
                )}
              </>
            )}

            {/* EXAMES */}
            {activeTab === 'exames' && (
              <div className="perfil-scroll-area">
                {exames.length > 0 ? (
                  exames.map((exame) => (
                    <div key={exame.id_exames} className="perfil-consulta-card">
                      <h3 title={decodeUTF8(exame.nome_ficheiro)}>
                        {decodeUTF8(exame.nome_ficheiro)}
                      </h3>
                      <p>
                        <strong>Data:</strong>{' '}
                        {exame.data_upload
                          ? new Date(exame.data_upload.replace(' ', 'T')).toLocaleDateString('pt-PT')
                          : '—'}
                      </p>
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
              <>
                {planos.length > 0 ? (
                  planos.map((plano) => (
                    <div key={plano.id_planos_tratamento} className="perfil-consulta-card">
                      <h3>{plano.nome_plano}</h3>
                      <p><strong>Data:</strong> {new Date(plano.data_criacao).toLocaleDateString('pt-PT')}</p>
                    </div>
                  ))
                ) : (
                  <div className="perfil-empty-state">
                    <p>Sem registo de planos de tratamento</p>
                  </div>
                )}
              </>
            )}
            {/* DECLARAÇÕES */}
            {activeTab === 'declaracoes' && (
              <div className="perfil-scroll-area">
                {declaracoes.length > 0 ? (
                  declaracoes.map((declaracao) => (
                    <div
                      key={declaracao.id_declaracoes || declaracao.id_documento}
                      className="perfil-consulta-card"
                    >
                      <h3 title={decodeUTF8(declaracao.nome_ficheiro)}>
                        {decodeUTF8(declaracao.nome_ficheiro)}
                      </h3>

                      <p>
                        <strong>Tipo:</strong>{' '}
                        {declaracao.tipo_documento || 'Declaração'}
                      </p>

                      <p>
                        <strong>Data:</strong>{' '}
                        {declaracao.data_upload
                          ? new Date(
                            declaracao.data_upload.replace(' ', 'T')
                          ).toLocaleDateString('pt-PT')
                          : '—'}
                      </p>

                      {/* Se tiver URL para download */}
                      {declaracao.ficheiro_url && (
                        <a
                          href={declaracao.ficheiro_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="perfil-link"
                        >
                          Ver documento
                        </a>
                      )}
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
    </div>
  );
}

export default HistoricoDeclaracoes;