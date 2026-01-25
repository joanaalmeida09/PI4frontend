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
  const [consultas, setConsultas] = useState([]);

  const [exames, setExames] = useState([]);
  const [planos, setPlanos] = useState([]);
  const [historico, setHistorico] = useState([]);

  const [activeTab, setActiveTab] = useState('perfil');

  useEffect(() => {
    let id = location.state?.id_perfis;
    let nome = location.state?.nome;

    if (!id) {
      const storedData = localStorage.getItem('paciente_wizard_data');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        id = parsed.id_perfis;
        nome = parsed.nome;
      }
    }

    if (id) {
      setIdPerfis(id);
      setNomePaciente(nome || "");
      fetchConsultas(id);

      fetchExames(id);
      fetchPlanos(id);
      fetchHistorico(id);

    } else {
      console.warn("Nenhum ID de perfil fornecido em HistoricoDeclaracoes.");
    }
  }, [location.state]);

  const fetchConsultas = async (id) => {
    setLoading(true);
    try {
      const response = await api.get(`/consultas/paciente/${id}`);
      setConsultas(response.data.consultas || []);
    } catch (error) {
      console.error("Erro ao buscar consultas:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistorico = async (id) => {
    setLoading(true);
    try {
      const response = await api.get(`/consultas/paciente/${id}`);
      setConsultas(response.data.consultas || []);
    } catch (error) {
      console.error("Erro ao buscar consultas:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchExames = async (id) => {
    try {
      const res = await api.get(`/exames-clinicos/paciente/${id}`);
      setExames(res.data.exames || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPlanos = async (id) => {
    try {
      const res = await api.get(`/planos-tratamento/paciente/${id}`);
      setPlanos(res.data.planos || []);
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
    <div className="perfil-container">
      <div className="perfil-banner"> </div>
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
        </div>

        {/* CONTEÚDO */}
        <div className="perfil-content">

          {/* PERFIL */}
          {activeTab === 'perfil' && (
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
                  <p>Sem registo de dados pessoais</p>
                </div>
              )}
            </>
          )}


          {/* HISTÓRICO */}
          {activeTab === 'historico' && (
            <>
              {loading ? (
                <p>A carregar consultas...</p>
              ) : consultas.length > 0 ? (
                <div className="perfil-consultations-list">
                  {consultas.map((consulta) => (
                    <div key={consulta.id_consultas} className="perfil-consulta-card">
                      <h3>Consulta</h3>
                      <p><strong>Médico:</strong> {consulta.Medico?.nome_med || "Não atribuído"}</p>
                      <p><strong>Tipo:</strong> {consulta.TipoConsulta?.designacao || "Consulta Geral"}</p>
                      <p><strong>Data:</strong> {new Date(consulta.data_consulta).toLocaleDateString('pt-PT')}</p>
                      <p><strong>Hora:</strong> {consulta.horario_inicio?.substring(0, 5)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="perfil-empty-state">
                  <p>Sem registo de presenças ou atestados médicos</p>
                </div>
              )}
            </>
          )}

          {/* EXAMES */}
          {activeTab === 'exames' && (
            <>
              {exames.length > 0 ? (
                exames.map((exame) => (
                  <div key={exame.id_exames} className="perfil-consulta-card">
                    <h3>{exame.nome_exame}</h3>
                    <p><strong>Data:</strong> {new Date(exame.data).toLocaleDateString('pt-PT')}</p>
                  </div>
                ))
              ) : (
                <div className="perfil-empty-state">
                  <p>Sem registo de exames clínicos</p>
                </div>
              )}
            </>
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

        </div>
      </div>
    </div>
  );
};


export default HistoricoDeclaracoes;
