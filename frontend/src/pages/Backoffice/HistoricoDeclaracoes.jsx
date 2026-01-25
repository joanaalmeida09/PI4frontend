import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/historicoDeclaracoes.css';

const HistoricoDeclaracoes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);
  const [consultas, setConsultas] = useState([]);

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

  const handleNext = () => {
    navigate('/backoffice/pacientes/criar/dependentes', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  // Função para obter as iniciais
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="hdec-container">
      {/* Banner Superior */}
      <div className="hdec-banner">
      </div>

      {/* Card Principal */}
      <div className="hdec-form-card">
        {/* Header do Card */}
        <div className="hdec-card-header">
          <div className="hdec-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="hdec-tabs-container">
            <div className="hdec-tab">Histórico e Declarações</div>
          </div>
          <div className="hdec-passos-info">
            <span>passos 7/9</span>
            <button type="button" className="hdec-btn-proximo" onClick={handleNext}>
              Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
            </button>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="hdec-content">
          {loading ? (
            <p>A carregar consultas...</p>
          ) : consultas.length > 0 ? (
            <div className="hdec-consultations-list">
              {consultas.map((consulta) => (
                <div key={consulta.id_consultas} className="hdec-consulta-card">
                  <div className="hdec-consulta-header">
                    <h3>Consulta</h3>
                  </div>
                  
                  <div className="hdec-consulta-body">
                    <div className="hdec-consulta-info">
                      <div className="hdec-info-item">
                        <label>Médico</label>
                        <span>{consulta.Medico?.nome_med || consulta.Medicos?.nome_med || "Não atribuído"}</span>
                      </div>
                      <div className="hdec-info-item">
                        <label>Tipo de consulta</label>
                        <span>{consulta.TipoConsulta?.designacao || consulta.TipoConsultas?.designacao || "Consulta Geral"}</span>
                      </div>
                      <div className="hdec-info-row">
                        <div className="hdec-info-item">
                          <label>Data</label>
                          <span>{new Date(consulta.data_consulta).toLocaleDateString('pt-PT')}</span>
                        </div>
                        <div className="hdec-info-item">
                          <label>Horário</label>
                          <span>{consulta.horario_inicio?.substring(0, 5)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="hdec-empty-state">
              <p>Sem registo de presenças ou atestados médicos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoricoDeclaracoes;
