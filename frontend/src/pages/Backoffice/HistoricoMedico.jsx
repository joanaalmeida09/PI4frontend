import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import '../../styles/historicoMedico.css';

const HistoricoMedico = () => {
  const navigate = useNavigate();

  return (
    <div className="hm-container">
      {/* Banner Superior */}
      <div className="hm-banner">
        <button className="hm-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card do Formulário */}
      <div className="hm-form-card">
        {/* Header do Card */}
        <div className="hm-card-header">
          <div className="hm-avatar-placeholder"></div>
          <div className="hm-tabs-container">
            <div className="hm-tab">Histórico Médico Geral</div>
            <div className="hm-passos-info">
              <span>passos 4/9</span>
              <div className="hm-buttons-group">
                <button type="button" className="hm-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar/plano-tratamento')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="hm-btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/exames-clinicos')}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <form className="hm-form">
          <div className="hm-form-grid-full">
            <div className="hm-form-group">
              <label>Condições de saúde pré-existentes</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hm-form-group">
              <label>Medicamentos em uso</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hm-form-group">
              <label>Alergias</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hm-form-group">
              <label>Cirurgias anteriores</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hm-form-group">
              <label>Internamentos</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hm-form-group">
              <label>Gravidez atual</label>
              <div className="hm-radio-group">
                <label className="hm-radio-label">
                  <input type="radio" name="gravidez" className="hm-radio-input" />
                  Sim
                </label>
                <label className="hm-radio-label">
                  <input type="radio" name="gravidez" className="hm-radio-input" defaultChecked />
                  Não
                </label>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HistoricoMedico;
