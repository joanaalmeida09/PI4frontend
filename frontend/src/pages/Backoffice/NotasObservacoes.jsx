import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaPlus, FaRegEdit, FaPaperPlane } from 'react-icons/fa';
import '../../styles/notasObservacoes.css';

const NotasObservacoes = () => {
  const navigate = useNavigate();
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const handleCreatePatient = () => {
    // Aqui seria a lógica para enviar todos os dados para o backend
    setIsSuccessModalOpen(true);
  };

  const handleCloseSuccessModal = () => {
    setIsSuccessModalOpen(false);
    navigate('/backoffice/pacientes');
  };

  return (
    <div className="no-container">
      {/* Banner Superior */}
      <div className="no-banner">
        <button className="no-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="no-form-card">
        {/* Header do Card */}
        <div className="no-card-header">
          <div className="no-avatar-placeholder"></div>
          <div className="no-tabs-container">
            <div className="no-tab">Notas e Observações</div>
            <div className="no-passos-info">
              <span>passos 9/9</span>
              <div className="no-buttons-group">
                <button type="button" className="no-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar/dependentes')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="no-btn-criar" onClick={handleCreatePatient}>
                  <FaPlus style={{ marginRight: '8px' }} /> Criar Paciente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="no-content">
          <div className="no-empty-state">
            <div className="no-input-container">
              <FaRegEdit className="no-input-icon" />
              <input 
                type="text" 
                className="no-input" 
                placeholder="Adicionar notas e observações..." 
              />
              <FaPaperPlane className="no-send-icon" />
            </div>
          </div>
        </div>
      </div>

      {/* Modal Sucesso */}
      {isSuccessModalOpen && (
        <div className="no-modal-overlay">
          <div className="no-modal">
            <h2 className="no-modal-title">Adicionar Paciente</h2>
            <p className="no-modal-text">Foi adicionado o paciente com sucesso!</p>
            <button className="no-btn-fechar" onClick={handleCloseSuccessModal}>
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotasObservacoes;
