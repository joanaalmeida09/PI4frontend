import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPlus, FaSearch, FaEllipsisH, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/pacientes.css';

const Pacientes = () => {
  const navigate = useNavigate();
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState(null); 
  const [dependentesIds, setDependentesIds] = useState(new Set());
  
  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const fetchPacientes = async () => {
    try {
      const response = await api.get('/pacientes');
      const data = Array.isArray(response.data) ? response.data : (response.data.pacientes || []);
      setPacientes(data);
      setLoading(false);
      
      // Buscar dependentes em background sem bloquear a UI
      fetchDependentes(data);
    } catch (error) {
      console.error("Erro ao buscar pacientes:", error);
      setLoading(false);
    }
  };

  const fetchDependentes = async (pacientesList) => {
    try {
      const ids = new Set();
      // Buscar todos os dependentes em paralelo
      const promises = pacientesList.map(async (paciente) => {
        try {
          const response = await api.get(`/dependentes/${paciente.id_perfis}`);
          const deps = response.data.dependentes || [];
          deps.forEach(dep => ids.add(dep.id_perfis));
        } catch (error) {
          // Ignora erros de pacientes sem dependentes
        }
      });
      
      await Promise.all(promises);
      setDependentesIds(ids);
    } catch (error) {
      console.error("Erro ao buscar dependentes:", error);
    }
  };

  useEffect(() => {
    fetchPacientes();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Tem a certeza que deseja eliminar este paciente?")) {
      try {
        await api.delete(`/pacientes/${id}`);
        fetchPacientes(); // Refresh list
      } catch (error) {
        console.error("Erro ao eliminar paciente:", error);
        alert("Erro ao eliminar paciente.");
      }
    }
  };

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
  const currentItems = pacientes.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(pacientes.length / itemsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div className="pacientes-container">
      {/* Header da página */}
      <div className="pacientes-header">
        <h1>Pacientes</h1>
        <Link to="/backoffice/pacientes/criar" className="btn-criar">
          <FaPlus style={{ marginRight: '8px' }} />
          Criar Paciente
        </Link>
      </div>

      {/* Cabeçalho da lista de pacientes */}
      <div className="pacientes-list-header">
        <span>Nome Paciente</span>
        <span style={{ marginLeft: '510px' }}>Tipo</span>
      </div>

      {/* Conteúdo principal */}
      <div className="pacientes-content">
        {loading ? (
          <p>A carregar...</p>
        ) : pacientes.length === 0 ? (
          <div className="no-pacientes-message">
            <p>Não existem pacientes criados</p>
          </div>
        ) : (
          <>
            <div className="pacientes-list">
              {currentItems.map((paciente) => (
                <div key={paciente.id_perfis} className="paciente-item">
                  <div className="paciente-info">
                    <div className="paciente-avatar">
                      {getInitials(paciente.nome)}
                    </div>
                    <span className="paciente-nome">{paciente.nome}</span>
                  </div>
                  
                  <span className="paciente-tipo">
                    {dependentesIds.has(paciente.id_perfis) ? 'Dependente' : ''}
                  </span>
                  
                  <div className="action-container">
                    <button className="btn-actions" onClick={(e) => toggleMenu(e, paciente.id_perfis)}>
                      <FaEllipsisH />
                    </button>
                    
                    {openMenuId === paciente.id_perfis && (
                      <div className="dropdown-menu">
                        <button className="dropdown-item" onClick={() => navigate('/backoffice/pacientes/ver', { state: { id_perfis: paciente.id_perfis, nome: paciente.nome } })}>Ver perfil</button>
                        <button className="dropdown-item" onClick={() => handleDelete(paciente.id_perfis)}>Eliminar perfil</button>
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

export default Pacientes;
