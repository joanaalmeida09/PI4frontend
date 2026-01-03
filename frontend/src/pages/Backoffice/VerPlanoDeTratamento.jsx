import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaChevronLeft, FaFilePdf, FaCheckCircle, FaEye } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/planoDeTratamento.css';

const VerPlanoDeTratamento = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // ID do paciente
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [nomePaciente, setNomePaciente] = useState("");

  // Função para obter as iniciais
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  useEffect(() => {
    if (id) {
      // Buscar nome do paciente
      api.get(`/pacientes/${id}`)
         .then(res => {
           const paciente = res.data.paciente || res.data;
           setNomePaciente(paciente.nome || "");
         })
         .catch(err => console.error("Erro ao buscar nome:", err));

      // Buscar planos
      fetchPlans(id);
    }
  }, [id]);

  const fetchPlans = async (patientId) => {
    try {
      const res = await api.get(`/planos-tratamento/paciente/${patientId}`);
      if (res.data && res.data.planos) {
        setTreatmentPlans(res.data.planos.map(plano => ({
          id: plano.id_planos_tratamento,
          title: plano.nome_plano || 'Plano de Tratamento',
          fileName: plano.ficheiro_url ? 'Plano de Tratamento.pdf' : 'Sem ficheiro',
          fileSize: 'N/A',
          status: 'Concluído',
          fileUrl: plano.ficheiro_url
        })));
      }
    } catch (error) {
      console.error("Erro ao buscar planos:", error);
    }
  };

  return (
    <div className="pt-container">
      {/* Banner Superior */}
      <div className="pt-banner">
        <button className="pt-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="pt-form-card">
        {/* Header do Card */}
        <div className="pt-card-header">
          <div className="pt-avatar-placeholder">
            {getInitials(nomePaciente)}
          </div>
          <div className="pt-tabs-container">
            <div className="pt-tab">Plano de Tratamento</div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="pt-content">
          {treatmentPlans.length === 0 ? (
            <div className="pt-empty-state">
              <p>Sem registo de planos de tratamento.</p>
            </div>
          ) : (
            <div className="pt-plans-list">
              {treatmentPlans.map((plan) => (
                <div key={plan.id} className="pt-plan-item">
                  <div className="pt-plan-title">{plan.title}</div>
                  <div className="pt-file-info">
                    <FaFilePdf className="pt-file-icon" />
                    <div className="pt-file-details">
                      <span className="pt-file-name">{plan.fileName}</span>
                      <div className="pt-file-meta">
                        <span className="pt-status-concluido">
                          <FaCheckCircle /> {plan.status}
                        </span>
                      </div>
                    </div>
                    <div className="pt-actions">
                      {plan.fileUrl && (
                        <div className="pt-action-btn" onClick={() => window.open(plan.fileUrl, '_blank')} title="Ver ficheiro">
                          <FaEye />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerPlanoDeTratamento;
