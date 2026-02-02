import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilePdf, FaImage, FaEye, FaEdit, FaSave, FaTrash, FaPlus, FaCloudUploadAlt } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/historicoDeclaracoes.css';

const VerHistoricoDeclaracoes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);
  const [consultas, setConsultas] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedConsulta, setSelectedConsulta] = useState(null);
  const [tiposDocumentos, setTiposDocumentos] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [formData, setFormData] = useState({
    id_tipo_documentos: '',
    ficheiro: null,
    fileName: ''
  });

  useEffect(() => {
    let id = location.state?.id_perfis;
    let nome = location.state?.nome;

    if (!id) {
      const storedData = localStorage.getItem('paciente_wizard_data');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        id = parsed.id_perfis;
        nome = parsed.nome;
      }
    }

    if (id) {
      setIdPerfis(id);
      setNomePaciente(nome || "");
      fetchConsultas(id);
    }
    fetchTiposDocumentos();
  }, [location.state]);

  const fetchConsultas = async (id) => {
    setLoading(true);
    try {
      const response = await api.get(`/consultas/paciente/${id}`);
      setConsultas(response.data.consultas || []);
    } catch (error) {
      console.error("Erro ao buscar consultas:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTiposDocumentos = async () => {
    try {
      const response = await api.get('/tipos-documentos');
      setTiposDocumentos(response.data.tipos || []);
    } catch (error) {
      console.error("Erro ao buscar tipos de documentos:", error);
    }
  };

  const handleNext = () => {
    navigate('/backoffice/pacientes/ver/dependentes', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  const handleDelete = async (id) => {
    console.log("A tentar eliminar documento com ID:", id);
    if (window.confirm("Tem a certeza que deseja eliminar este documento?")) {
      try {
        await api.delete(`/consultas/documentos/${id}`);
        console.log("Documento eliminado com sucesso no frontend.");
        fetchConsultas(idPerfis);
      } catch (error) {
        console.error("Erro ao eliminar documento:", error);
        alert("Erro ao eliminar documento.");
      }
    }
  };

  const openModal = (consulta) => {
    console.log("Opening modal for consulta:", consulta);
    setSelectedConsulta(consulta);
    setIsModalOpen(true);
    setFormData({
      id_tipo_documentos: '',
      ficheiro: null,
      fileName: ''
    });
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedConsulta(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        ficheiro: file,
        fileName: file.name
      });
    }
  };

  const handleUpload = async () => {
    if (!formData.id_tipo_documentos || !formData.ficheiro) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    setModalLoading(true);
    try {
      const data = new FormData();
      data.append('id_tipo_documentos', formData.id_tipo_documentos);
      data.append('ficheiro', formData.ficheiro);

      await api.post(`/consultas/${selectedConsulta.id_consultas}/declaracoes`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert("Declaração emitida com sucesso!");
      closeModal();
      fetchConsultas(idPerfis);
    } catch (error) {
      console.error("Erro ao emitir declaração:", error);
      alert("Erro ao emitir declaração.");
    } finally {
      setModalLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="hdec-container">
      <div className="hdec-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="hdec-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>

        <div style={{ display: 'flex', gap: '10px', marginRight: '40px', marginTop: '5px' }}>
          {isEditing && (
            <button 
              type="button" 
              onClick={() => setIsEditing(false)}
              className="ver-btn-cancelar"
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                color: 'white', 
                border: '1px solid white', 
                borderRadius: '4px',
                padding: '8px 16px',
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              Cancelar
            </button>
          )}
          <button 
              type="button" 
              onClick={() => {
                  if (isEditing) {
                      alert("Histórico e Declarações atualizados com sucesso!");
                      setIsEditing(false);
                  } else {
                      setIsEditing(true);
                  }
              }}
              style={{ 
                  backgroundColor: 'white', 
                  color: '#a08b70', 
                  border: 'none', 
                  borderRadius: '4px',
                  padding: '8px 16px',
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  fontWeight: '600',
                  fontSize: '14px'
              }}
          >
              {isEditing ? <><FaSave /> Guardar</> : <><FaEdit /> Editar Perfil</>}
          </button>
        </div>
      </div>

      <div className="hdec-form-card">
        <div className="hdec-card-header">
          <div className="hdec-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
            {getInitials(nomePaciente)}
          </div>
          <div className="hdec-tabs-container">
            <div className="hdec-tab">Histórico e Declarações</div>
          </div>
          <div className="hdec-passos-info">
            <span>Passo 7/9</span>
            <button className="hdec-btn-proximo" onClick={handleNext}>
              Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
            </button>
          </div>
        </div>

        <div className="hdec-form">
          <div className="hdec-content">
            
            {loading ? (
              <p>A carregar consultas...</p>
            ) : consultas.length > 0 ? (
              <div className="hdec-consultations-list">
                {consultas.map((consulta) => (
                  <div key={consulta.id_consultas} className="hdec-consulta-card">
                    <div className="hdec-consulta-header">
                      <h3>Consulta</h3>
                      {isEditing && (
                        <button className="hdec-btn-emitir" onClick={() => openModal(consulta)}>
                          <FaPlus /> Emitir Declaração
                        </button>
                      )}
                    </div>
                    
                    <div className="hdec-consulta-body">
                      <div className="hdec-consulta-info">
                        <div className="hdec-info-item">
                          <label>Médico</label>
                          <span>{consulta.Medico?.nome_med || consulta.Medicos?.nome_med || "Não atribuído"}</span>
                        </div>
                        <div className="hdec-info-item">
                          <label>Tipo de consulta</label>
                          <span>{consulta.TipoConsulta?.designacao || consulta.TipoConsultas?.designacao || "Consulta Geral"}</span>
                        </div>
                        <div className="hdec-info-row">
                          <div className="hdec-info-item">
                            <label>Data</label>
                            <span>{new Date(consulta.data_consulta).toLocaleDateString('pt-PT')}</span>
                          </div>
                          <div className="hdec-info-item">
                            <label>Horário</label>
                            <span>{consulta.horario_inicio?.substring(0, 5)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="hdec-consulta-docs">
                        {consulta.Documentos && consulta.Documentos.length > 0 ? (
                          consulta.Documentos.map((doc) => (
                            <div key={doc.id_documentos} className="hdec-doc-item">
                              <div className="hdec-doc-icon">
                                {doc.url?.toLowerCase().endsWith('.pdf') ? <FaFilePdf /> : <FaImage />}
                              </div>
                              <div className="hdec-doc-details">
                                <span className="hdec-doc-name">{doc.titulo}</span>
                                <span className="hdec-doc-status">Concluído</span>
                              </div>
                              <div className="hdec-doc-actions">
                                <a 
                                  href={doc.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  title="Ver"
                                  className="hdec-btn-view-link"
                                >
                                  <FaEye />
                                </a>
                                {isEditing && (
                                  <button 
                                    className="hdec-btn-delete" 
                                    onClick={() => handleDelete(doc.id_documentos)} 
                                    title="Eliminar"
                                  >
                                    <FaTrash />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <p style={{ fontSize: '13px', color: '#999', fontStyle: 'italic' }}>Sem documentos associados.</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="hdec-empty-state">
                <p>Sem registo de presenças ou atestados médicos</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Emitir Declaração */}
      {isModalOpen && (
        <div className="hdec-modal-overlay">
          <div className="hdec-modal-content">
            <h2 className="hdec-modal-title">Emitir Declaração</h2>
            
            <div className="hdec-modal-form">
              <div className="hdec-modal-field">
                <label>Tipo de declaração</label>
                <select 
                  className="hdec-modal-select"
                  value={formData.id_tipo_documentos}
                  onChange={(e) => setFormData({...formData, id_tipo_documentos: e.target.value})}
                >
                  <option value="">Escolha um tipo de declaração...</option>
                  {Array.isArray(tiposDocumentos) && tiposDocumentos.map(tipo => (
                    <option key={tipo.id_tipo_documentos} value={tipo.id_tipo_documentos}>
                      {tipo.designacao}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hdec-modal-field">
                <label>Anexar Ficheiro</label>
                <div className="hdec-upload-area" onClick={() => fileInputRef.current.click()}>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    style={{ display: 'none' }} 
                    onChange={handleFileChange}
                    accept=".pdf,.png,.jpg,.jpeg"
                  />
                  <FaCloudUploadAlt className="hdec-upload-icon" />
                  <div className="hdec-upload-text">
                    {formData.fileName ? (
                      <b>{formData.fileName}</b>
                    ) : (
                      <>
                        <b>Escolhe um ficheiro para ser anexado</b><br />
                        JPEG, PNG, PDF e formatos que não ultrapassem 50MB
                      </>
                    )}
                  </div>
                  <button type="button" className="hdec-btn-procurar">Procurar ficheiro</button>
                </div>
              </div>

              <div className="hdec-modal-actions">
                <button type="button" className="hdec-btn-cancelar-modal" onClick={closeModal}>Cancelar</button>
                <button 
                  type="button"
                  className="hdec-btn-guardar-modal" 
                  onClick={handleUpload}
                  disabled={modalLoading || !formData.id_tipo_documentos || !formData.ficheiro}
                >
                  {modalLoading ? "A guardar..." : "Guardar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerHistoricoDeclaracoes;
