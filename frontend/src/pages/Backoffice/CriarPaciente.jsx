import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaInfoCircle, FaChevronDown } from 'react-icons/fa';
import '../../styles/criarPaciente.css';

const CriarPaciente = () => {
  const navigate = useNavigate();

  return (
    <div className="criar-paciente-container">
      {/* Banner Superior com Gradiente e Seta de Voltar */}
      <div className="banner-superior">
        <button className="btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card do Formulário */}
      <div className="form-card">
        {/* Header do Card com Avatar e Tabs */}
        <div className="card-header">
          <div className="avatar-placeholder"></div>
          <div className="tabs-container">
            <div className="tab active">Perfil</div>
            <div className="passos-info">
              <span>passos 1/9</span>
              <button className="btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/historico-dentario')}>
                Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <form className="paciente-form">
          <div className="form-grid">
            {/* Nome Completo */}
            <div className="form-group">
              <label>Nome Completo <span className="required">*</span></label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* Data de Nascimento */}
            <div className="form-group">
              <label>Data de Nascimento <span className="required">*</span></label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* Estado Civil */}
            <div className="form-group">
              <label>Estado Civil</label>
              <div className="select-wrapper">
                <input type="text" placeholder="Escolha uma opção" />
                <FaChevronDown className="select-icon" />
              </div>
            </div>

            {/* Nº Utente */}
            <div className="form-group">
              <label>Nº Utente <span className="required">*</span></label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* Género */}
            <div className="form-group">
              <label>Género</label>
              <div className="select-wrapper">
                <input type="text" placeholder="Escolha uma opção" />
                <FaChevronDown className="select-icon" />
              </div>
            </div>

            {/* Profissão */}
            <div className="form-group">
              <label>Profissão</label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* NIF */}
            <div className="form-group">
              <label>NIF <span className="required">*</span></label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* Telefone */}
            <div className="form-group">
              <label>Telefone <span className="required">*</span></label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* Email */}
            <div className="form-group">
              <label>Email <span className="required">*</span></label>
              <input type="email" placeholder="Escreva algo aqui..." />
            </div>

            {/* Endereço */}
            <div className="form-group">
              <label>Endereço <span className="required">*</span></label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* Código Postal */}
            <div className="form-group">
              <label>Código Postal <span className="required">*</span></label>
              <input type="text" placeholder="Escreva algo aqui..." />
            </div>

            {/* Subsistemas de Saúde */}
            <div className="form-group">
              <label>Subsistemas de Saúde <span className="required">*</span></label>
              <div className="select-wrapper">
                <input type="text" placeholder="Escolha uma opção" />
                <FaChevronDown className="select-icon" />
              </div>
            </div>
          </div>

          {/* Info Rodapé */}
          <div className="form-footer">
            <FaInfoCircle className="info-icon" />
            <span>Os elementos que contenham * são de carácter obrigatório</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CriarPaciente;
