import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaSearch, FaEllipsisH, FaChevronLeft, FaChevronRight, FaCloudUploadAlt, FaTimes, FaFilePdf, FaImage, FaCheckCircle, FaTrash } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/consentimentos.css';

const Consentimentos = () => {
  const [consentimentos, setConsentimentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  // Estados para o Modal de Upload
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Estados para visualizar documento
  const [isModalVerOpen, setIsModalVerOpen] = useState(false);
  const [documentUrl, setDocumentUrl] = useState('');
  const [isModalAvisoOpen, setIsModalAvisoOpen] = useState(false);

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

  // Handlers para ações do menu
  const handleVerDocumento = (paciente) => {
    if (paciente.estado === 'assinado' && paciente.ficheiro_assinado) {
      setDocumentUrl(paciente.ficheiro_assinado);
      setIsModalVerOpen(true);
    } else if (paciente.estado === 'assinado' && !paciente.ficheiro_assinado) {
      // Já assinou pela app, mas não há documento físico
      setSelectedPaciente(paciente); // Guardar paciente para mostrar mensagem personalizada
      setIsModalAvisoOpen(true);
    } else {
      setIsModalAvisoOpen(true);
    }
  };

  const handleOpenUploadModal = (paciente) => {
    setSelectedPaciente(paciente);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        alert("O ficheiro excede o limite de 50MB.");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSaveUpload = async () => {
    if (!selectedFile || !selectedPaciente) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('ficheiro', selectedFile);

    try {
      const response = await api.put(`/consentimentos/${selectedPaciente.id_perfis}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Atualizar lista local
      setConsentimentos(prev => prev.map(c => 
        c.id_perfis === selectedPaciente.id_perfis ? { ...c, ...response.data.consentimento } : c
      ));

      setIsModalOpen(false);
      setSelectedFile(null);
      alert("Ficheiro carregado com sucesso!");
    } catch (error) {
      console.error("Erro ao carregar ficheiro:", error);
      alert("Erro ao carregar ficheiro.");
    } finally {
      setIsUploading(false);
    }
  };

  // Função para obter as iniciais do nome
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('pt-PT');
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
    <div className="consentimentos-container">
      {/* Header da página */}
      <div className="consentimentos-header">
        <h1>Consentimentos (RGPD)</h1>

      </div>

      {/* Cabeçalho da lista de consentimentos */}
      <div className="consentimentos-list-header">
        <span className="col-nome">Nome Paciente</span>
        <span className="col-estado">Estado</span>
        <span className="col-data">Assinado em</span>
        <span className="col-acoes"></span>
      </div>

      {/* Conteúdo principal */}
      <div className="consentimentos-content">
        {loading ? (
          <p>A carregar...</p>
        ) : consentimentos.length === 0 ? (
          <div className="no-consentimentos-message">
            <p>Não existem consentimentos criados</p>
          </div>
        ) : (
          <>
            <div className="consentimentos-list">
              {currentItems.map((paciente) => (
                <div key={paciente.id_perfis} className="consentimentos-item">
                  <div className="consentimentos-info col-nome">
                    <div className="consentimentos-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#D9D9D9', color: '#4b4b4b', fontWeight: 'bold' }}>
                      {getInitials(paciente.perfil?.nome)}
                    </div>
                    <span className="consentimentos-nome">
                      {paciente.perfil?.nome || 'Sem nome'}
                    </span>
                  </div>

                  <div className="col-estado">
                    {paciente.estado === 'assinado' ? (
                      <span className="status-assinado">Assinado</span>
                    ) : (
                      <span className="status-pendente">Pendente</span>
                    )}
                  </div>

                  <div className="col-data">
                    <span>
                      {formatDate(paciente.data_assinatura)}
                    </span>
                  </div>

                  <div className="action-container col-acoes">
                    <button className="btn-actions" onClick={(e) => toggleMenu(e, paciente.id_perfis)}>
                      <FaEllipsisH />
                    </button>

                    {openMenuId === paciente.id_perfis && (
                      <div className="dropdown-menu">
                        <button className="dropdown-item" onClick={() => handleVerDocumento(paciente)}>Ver documento</button>
                        <button className="dropdown-item" onClick={() => handleOpenUploadModal(paciente)}>Carregar Ficheiro Assinado</button>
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

      {/* Modal Carregar Ficheiro */}
      {/* Modal Carregar Ficheiro */}
      {isModalOpen && (
        <div className="modal-consent-overlay">
          <div className="modal-consent-card">
            <div className="modal-header-flex">
              <h2 className="modal-consent-title" style={{ margin: 0, textAlign: 'left' }}>Carregar Ficheiro Assinado</h2>
              <button className="modal-consent-close" onClick={() => setIsModalOpen(false)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-consent-field">
              {!selectedFile ? (
                <div 
                  className="modal-consent-upload-area"
                  onClick={() => fileInputRef.current.click()}
                >
                  <FaCloudUploadAlt size={48} className="upload-icon" />
                  <p className="upload-text-main">Anexar ficheiro assinado (PDF ou Imagem)</p>
                  <p className="upload-text-sub">JPEG, PNG, PDF (Máx. 50MB)</p>
                  <button className="btn-escolher-ficheiro" onClick={(e) => { e.stopPropagation(); fileInputRef.current.click(); }}>
                    Escolher ficheiro
                  </button>
                </div>
              ) : (
                <div className="selected-file-info">
                  <div className="selected-file-left">
                    <div className="selected-file-icon-wrapper">
                      {selectedFile.type.includes('pdf') ? <FaFilePdf size={20} /> : <FaImage size={20} />}
                    </div>
                    <div className="selected-file-details">
                      <span className="selected-file-name">{selectedFile.name}</span>
                      <span className="selected-file-status">
                         <FaCheckCircle size={14} style={{ color: '#27AE60', marginRight: '4px' }} /> Concluído • {new Date().toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <button className="btn-remove-selected" onClick={() => setSelectedFile(null)}>
                    <FaTrash size={14} /> Remover
                  </button>
                </div>
              )}
              
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleFileChange}
                accept=".jpg,.jpeg,.png,.pdf"
              />
            </div>

            <div className="modal-consent-footer">
              <button className="btn-cancelar-modal" onClick={() => setIsModalOpen(false)}>Cancelar</button>
              <button 
                className={`btn-guardar-modal ${(!selectedFile || isUploading) ? 'disabled' : ''}`} 
                onClick={handleSaveUpload}
                disabled={!selectedFile || isUploading}
              >
                {isUploading ? "A processar..." : "Guardar Documento"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ver Documento */}
      {isModalVerOpen && (
        <div className="modal-consent-overlay">
          <div className="modal-consent-card ver-documento">
            <div className="modal-header-flex">
              <h2 className="modal-consent-title" style={{ margin: 0 }}>Visualizar Documento</h2>
              <button className="modal-consent-close" onClick={() => setIsModalVerOpen(false)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="document-preview">
              {documentUrl ? (
                documentUrl.toLowerCase().split('?')[0].endsWith('.pdf') ? (
                  <iframe 
                    src={documentUrl} 
                    title="Documento de Consentimento"
                    width="100%"
                    height="600px"
                    style={{ border: 'none' }}
                  />
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                    <img src={documentUrl} alt="Documento" style={{ maxWidth: '100%', borderRadius: '8px' }} />
                  </div>
                )
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                  A carregar documento...
                </div>
              )}
            </div>

            <div className="modal-consent-footer">
                <button 
                    className="btn-guardar-modal" 
                    style={{ maxWidth: '200px', margin: '0 auto' }}
                    onClick={() => setIsModalVerOpen(false)}
                >
                    Fechar
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Aviso - Sem Documento */}
      {isModalAvisoOpen && (
        <div className="modal-consent-overlay" onClick={() => setIsModalAvisoOpen(false)}>
          <div className="modal-consent-card modal-aviso-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-consent-close" onClick={() => setIsModalAvisoOpen(false)}>
              <FaTimes />
            </button>
            
            <div className="modal-aviso-content">
              <div className="modal-aviso-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                </svg>
              </div>
              {selectedPaciente?.estado === 'assinado' && !selectedPaciente?.ficheiro_assinado ? (
                <>
                  <h3 className="modal-aviso-title">Consentimento assinado pela aplicação</h3>
                  <p className="modal-aviso-text">
                    Este paciente já assinou o consentimento através da aplicação móvel.
                  </p>
                  <p className="modal-aviso-text-secondary">
                    Não existe documento físico disponível para visualização.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="modal-aviso-title">Documento não disponível</h3>
                  <p className="modal-aviso-text">
                    Ainda não existe um documento assinado para este paciente.
                  </p>
                  <p className="modal-aviso-text-secondary">
                    É necessário primeiro carregar o ficheiro assinado para poder visualizá-lo.
                  </p>
                </>
              )}
              <button className="btn-modal-aviso-fechar" onClick={() => setIsModalAvisoOpen(false)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Consentimentos;
