import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaChevronDown } from 'react-icons/fa';
import '../../styles/historicoDentario.css';

const HistoricoDentario = () => {
  const navigate = useNavigate();

  return (
    <div className="hd-container">
      {/* Banner Superior com Gradiente e Seta de Voltar */}
      <div className="hd-banner">
        <button className="hd-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card do Formulário */}
      <div className="hd-form-card">
        {/* Header do Card com Avatar e Tabs */}
        <div className="hd-card-header">
          <div className="hd-avatar-placeholder"></div>
          <div className="hd-tabs-container">
            <div className="hd-tab">Histórico Dentário</div>
            <div className="hd-passos-info">
              <span>passos 2/9</span>
              <div className="hd-buttons-group">
                <button type="button" className="hd-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="hd-btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/plano-tratamento')}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <form className="hd-form">
          <div className="hd-form-grid-full">
            <div className="hd-form-group">
              <label>Motivo da primeira consulta</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hd-form-group">
              <label>Condições pré-existente</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hd-form-group">
              <label>Tratamentos anteriores</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hd-form-group">
              <div className="hd-file-upload-wrapper">
                <span>Anexar ficheiro de consentimento (PDF até 10 MB)</span>
                <button type="button" className="hd-btn-procurar">Procurar ficheiro</button>
              </div>
            </div>

            <div className="hd-form-group">
              <label>Experiência com anestesias</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hd-form-group">
              <label>Sensibilidade ou dor</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HistoricoDentario;
