import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaSearch, FaEllipsisH, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/pacientes.css';

const Consentimentos = () => {
  const [consentimentos, setConsentimentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState(null);

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Vai buscar dados da tabela "Consentimento" à base de dados
  useEffect(() => {
    const fetchConsentimentos = async () => {
      try {
        const response = await api.get('/consentimentos');

        const data = Array.isArray(response.data) ? response.data : [];
        // Ordenar por ID decrescente (mais recente primeiro)
        const sortedData = data.sort((a, b) => b.id_consentimentos - a.id_consentimentos);
        
        setConsentimentos(sortedData);

      } catch (error) {
        console.error("Erro ao buscar consentimentos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConsentimentos();
  }, []);

  //verificaçao das chaves vindas da base de dados
  useEffect(() => {
    if (consentimentos.length > 0) {
      console.log('PRIMEIRO ITEM:', consentimentos[0]);
      console.log('CHAVES:', Object.keys(consentimentos[0]));
    }
  }, [consentimentos]);


  // Fechar menu ao clicar fora (opcional, mas recomendado)
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const toggleMenu = (e, id) => {
    e.stopPropagation(); // Impede que o evento chegue ao window e feche logo o menu
    setOpenMenuId(openMenuId === id ? null : id);
  };

  // Função para obter as iniciais do nome
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  // Lógica de paginação
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = consentimentos.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(consentimentos.length / itemsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div className="pacientes-container">
      {/* Header da página */}
      <div className="pacientes-header">
        <h1>Consentimentos (RGPD)</h1>

      </div>

      {/* Cabeçalho da lista de pacientes */}
      <div className="pacientes-list-header">
        <span>Nome Paciente</span>
        <span>Estado</span>
        <span>Assinado em</span>
      </div>

      {/* Conteúdo principal */}
      <div className="pacientes-content">
        {loading ? (
          <p>A carregar...</p>
        ) : consentimentos.length === 0 ? (
          <div className="no-pacientes-message">
            <p>Não existem consentimentos criados</p>
          </div>
        ) : (
          <>
            <div className="pacientes-list">
              {currentItems.map((paciente) => (
                <div key={paciente.id_perfis} className="paciente-item">
                  <div className="paciente-info">
                    <div className="paciente-avatar">
                      {getInitials(paciente.perfil?.nome)}
                    </div>
                    <span className="paciente-nome">
                      {paciente.perfil?.nome || 'Sem nome'}
                    </span>
                  </div>

                  {/* Mostrar rótulo 'assinado' se o consentimento estiver assinado */}
                  {paciente.estado === 'assinado' && (
                    <div style={{ marginLeft: 12 }}>
                      <span style={{ color: '#2e7d32', fontWeight: 600 }}>assinado</span>
                    </div>
                  )}

                  <div className="action-container">
                    <button className="btn-actions" onClick={(e) => toggleMenu(e, paciente.id_perfis)}>
                      <FaEllipsisH />
                    </button>

                    {openMenuId === paciente.id_perfis && (
                      <div className="dropdown-menu">
                        <button className="dropdown-item">Ver documento</button>
                        <button className="dropdown-item">Carregar Ficheiro Assinado</button>
                        <button className="dropdown-item">Download Modelo</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Paginação */}
            <div className="pagination-container">
              <button
                className="pagination-btn nav-btn"
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <FaChevronLeft size={30} />
              </button>

              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index}
                  className={`pagination-btn ${currentPage === index + 1 ? 'active' : ''}`}
                  onClick={() => paginate(index + 1)}
                >
                  {index + 1}
                </button>
              ))}

              <button
                className="pagination-btn nav-btn"
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <FaChevronRight size={30} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Consentimentos;
