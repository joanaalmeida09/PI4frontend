import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import '../../styles/historicoDeclaracoes.css';

const HistoricoDeclaracoes = () => {
  const navigate = useNavigate();

  return (
    <div className="hd-container">
      {/* Banner Superior */}
      <div className="hd-banner">
        <button className="hd-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="hd-form-card">
        {/* Header do Card */}
        <div className="hd-card-header">
          <div className="hd-avatar-placeholder"></div>
          <div className="hd-tabs-container">
            <div className="hd-tab">Histórico e Declarações</div>
            <div className="hd-passos-info">
              <span>passos 7/9</span>
              <div className="hd-buttons-group">
                <button type="button" className="hd-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar/habitos')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="hd-btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/dependentes')}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo (Empty State) */}
        <div className="hd-content">
          <div className="hd-empty-state">
            <p>Sem registo de presenças ou atestados médicos</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoricoDeclaracoes;
