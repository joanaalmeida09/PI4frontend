import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaCloudUploadAlt, FaFilePdf, FaCheckCircle, FaTrash } from 'react-icons/fa';
import '../../styles/planoDeTratamento.css';

const PlanoDeTratamento = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [treatmentPlans, setTreatmentPlans] = useState([]);

  // Função para simular o clique no input de ficheiro
  const handleAttachClick = () => {
    fileInputRef.current.click();
  };

  // Função chamada quando um ficheiro é selecionado
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Adiciona o novo plano diretamente à lista
      setTreatmentPlans([...treatmentPlans, {
        id: Date.now(),
        nome: file.name.split('.')[0], // Usa o nome do ficheiro como título do plano
        fileName: file.name,
        fileSize: '60KB of 120KB', // Dados fictícios
        status: 'Concluído' // Status fictício
      }]);
    }
    // Reset do input para permitir selecionar o mesmo ficheiro novamente se necessário
    e.target.value = null;
  };

  const handleDelete = (id) => {
    setTreatmentPlans(treatmentPlans.filter(plan => plan.id !== id));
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
          <div className="pt-avatar-placeholder"></div>
          <div className="pt-tabs-container">
            <div className="pt-tab">Plano de Tratamento</div>
            <div className="pt-passos-info">
              <span>passos 3/9</span>
              <div className="pt-buttons-group">
                <button type="button" className="pt-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar/historico-dentario')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="pt-btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/historico-medico')}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="pt-content">
          {/* Input de ficheiro oculto */}
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
          />

          {treatmentPlans.length > 0 && (
            <div className="pt-header-actions">
              <button className="pt-btn-anexar" onClick={handleAttachClick}>
                Anexar Plano de Tratamento
              </button>
            </div>
          )}

          {treatmentPlans.length === 0 ? (
            <div className="pt-empty-state">
              <button className="pt-btn-anexar" onClick={handleAttachClick} style={{ marginBottom: '20px' }}>
                Anexar Plano de Tratamento
              </button>
              <p>Sem registo de plano de tratamento</p>
            </div>
          ) : (
            <div className="pt-plans-list">
              {treatmentPlans.map((plan) => (
                <div key={plan.id} className="pt-plan-item">
                  <h3 className="pt-plan-title">{plan.nome}</h3>
                  <div className="pt-file-info">
                    <FaFilePdf className="pt-file-icon" />
                    <div className="pt-file-details">
                      <span className="pt-file-name">{plan.fileName}</span>
                      <div className="pt-file-meta">
                        <span>{plan.fileSize}</span>
                        <span className="pt-status-concluido">
                          <FaCheckCircle /> {plan.status}
                        </span>
                      </div>
                    </div>
                    <div className="pt-actions">
                      <FaTrash onClick={() => handleDelete(plan.id)} style={{ cursor: 'pointer' }} />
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

export default PlanoDeTratamento;
