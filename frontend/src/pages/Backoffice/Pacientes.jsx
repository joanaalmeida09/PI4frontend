import React from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaSearch } from 'react-icons/fa';
import '../../styles/pacientes.css';

const Pacientes = () => {
  // Por agora, vamos simular uma lista vazia
  const pacientes = [];

  return (
    <div className="pacientes-container">
      {/* Header da página */}
      <div className="pacientes-header">
        <h1>Pacientes</h1>
        {/* O Link ainda não vai levar a lado nenhum, mas fica preparado */}
        <Link to="/backoffice/pacientes/criar" className="btn-criar">
          <FaPlus style={{ marginRight: '8px' }} />
          Criar Paciente
        </Link>
      </div>

      {/* Cabeçalho da lista de pacientes */}
      <div className="pacientes-list-header">
        <span>Nome Paciente</span>
      </div>

      {/* Conteúdo principal */}
      <div className="pacientes-content">
        {pacientes.length === 0 ? (
          <div className="no-pacientes-message">
            <p>Não existem pacientes criados</p>
          </div>
        ) : (
          /* Aqui ficaria a tabela ou lista de pacientes quando existirem */
          <p>Lista de pacientes aparecerá aqui.</p>
        )}
      </div>
    </div>
  );
};

export default Pacientes;
