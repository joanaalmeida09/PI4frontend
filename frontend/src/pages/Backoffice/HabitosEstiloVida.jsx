import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import '../../styles/habitosEstiloVida.css';

const HabitosEstiloVida = () => {
  const navigate = useNavigate();

  return (
    <div className="hev-container">
      {/* Banner Superior */}
      <div className="hev-banner">
        <button className="hev-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="hev-form-card">
        {/* Header do Card */}
        <div className="hev-card-header">
          <div className="hev-avatar-placeholder"></div>
          <div className="hev-tabs-container">
            <div className="hev-tab">Hábitos e Estilo de Vida</div>
            <div className="hev-passos-info">
              <span>passos 6/9</span>
              <div className="hev-buttons-group">
                <button type="button" className="hev-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar/exames-clinicos')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="hev-btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/historico-declaracoes')}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <form className="hev-form">
          <div className="hev-form-grid-full">
            <div className="hev-form-group">
              <label>Higiene Oral</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hev-form-group">
              <label>Alimentação</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hev-form-group">
              <label>Consumo de Substâncias</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hev-form-group">
              <label>Bruxismo</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            <div className="hev-form-group">
              <label>Atividade Desportiva</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HabitosEstiloVida;
