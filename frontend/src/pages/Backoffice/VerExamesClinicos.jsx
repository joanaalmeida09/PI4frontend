import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilePdf, FaImage, FaCheckCircle, FaTrash, FaCloudUploadAlt, FaEye, FaEdit, FaSave } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/examesClinicos.css';

const VerExamesClinicos = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Obter ID do paciente e carregar exames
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
      fetchExams(id);
    }
  }, [location.state]);

  const fetchExams = async (id) => {
    try {
      setLoading(true);
      const response = await api.get(`/exames-clinicos/${id}`);
      
      // Garantir que lidamos com o formato { exames: [] } ou []
      const data = response.data.exames || response.data;
      const examesArray = Array.isArray(data) ? data : [];

      const examesFormatados = examesArray.map(exame => ({
        id: exame.id_exames_clinicos,
        name: exame.nome_ficheiro || "Exame",
        url: exame.ficheiro_url,
        type: exame.nome_ficheiro?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
        status: 'Concluído',
        date: exame.data_upload
      }));
      setFiles(examesFormatados);
    } catch (error) {
      console.error("Erro ao buscar exames:", error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  const handleAttachClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const newFile = e.target.files[0];
    if (newFile && idPerfis) {
      setUploading(true);
      const formData = new FormData();
      formData.append('ficheiro', newFile);
      formData.append('tipo_exame', newFile.name);

      try {
        const response = await api.post(`/exames-clinicos/${idPerfis}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        const novoExame = response.data.exame;
        
        setFiles(prev => [...prev, {
          id: novoExame.id_exames_clinicos,
          name: novoExame.nome_ficheiro,
          url: novoExame.ficheiro_url,
          type: novoExame.nome_ficheiro?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
          status: 'Concluído',
          date: novoExame.data_upload
        }]);

      } catch (error) {
        console.error("Erro ao enviar exame:", error);
        alert("Erro ao enviar ficheiro.");
      } finally {
        setUploading(false);
        e.target.value = null;
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Tem a certeza que deseja eliminar este exame?")) return;

    try {
      await api.delete(`/exames-clinicos/exame/${id}`);
      setFiles(files.filter(file => file.id !== id));
    } catch (error) {
      console.error("Erro ao eliminar exame:", error);
      alert("Erro ao eliminar exame.");
    }
  };

  const handleNext = () => {
    if (isEditing) setIsEditing(false);
    navigate('/backoffice/pacientes/ver/habitos', { 
      state: { 
        id_perfis: idPerfis, 
        nome: nomePaciente 
      } 
    });
  };

  return (
    <div className="ec-container">
      <div className="ec-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="ec-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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
                      alert("Exames Clínicos atualizados com sucesso!");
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

      <div className="ec-form-card">
        <div className="ec-card-header">
          <div className="ec-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
            {getInitials(nomePaciente)}
          </div>
          <div className="ec-tabs-container">
            <div className="ec-tab active">Exames Clínicos</div>
            <div className="ec-passos-info">
              <span>passos 5/9</span>
              <button className="ec-btn-proximo" onClick={handleNext}>
                Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        </div>

        <div className="ec-content">
          {isEditing && (
            <div className="ec-file-upload-wrapper" style={{ marginBottom: files.length > 0 ? '20px' : '0' }}>
              <FaCloudUploadAlt size={40} color="#D0D4D9" />
              <span>
                {files.length > 0 ? "Adicionar outro exame ou documento" : "Anexar exames clínicos ou documentos (PDF ou Imagem)"}
              </span>
              <label htmlFor="file-upload" className="ec-btn-procurar">
                {uploading ? "A carregar..." : "Escolher ficheiro"}
              </label>
              <input 
                id="file-upload" 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleFileChange}
                accept="image/*,.pdf"
              />
            </div>
          )}

          {!isEditing && files.length === 0 ? (
            <div className="ec-empty-state" style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              padding: '60px 20px',
              textAlign: 'center',
              color: '#999',
              flex: 1
            }}>
              <FaCloudUploadAlt size={60} color="#D0D4D9" style={{ marginBottom: '20px' }} />
              <p style={{ fontSize: '16px', margin: 0 }}>Nenhum exame clínico registado.</p>
            </div>
          ) : isEditing && files.length === 0 ? null : (
            <div className="ec-files-list" style={{ overflowY: 'auto', flex: 1 }}>
              {loading ? (
                <p>A carregar exames...</p>
              ) : (
                files.map(file => (
                  <div key={file.id} className="ec-file-preview">
                    <div className="ec-file-info">
                      <div className="ec-file-icon-wrapper">
                        {file.type === 'pdf' ? <FaFilePdf size={20} /> : <FaImage size={20} />}
                      </div>
                      <div className="ec-file-details">
                        <span className="ec-file-name">{file.name}</span>
                        <div className="ec-file-status">
                          <FaCheckCircle /> {file.status} {file.date && `• ${new Date(file.date).toLocaleDateString()}`}
                        </div>
                      </div>
                    </div>
                    <div className="ec-file-actions">
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="ec-btn-ver">
                        <FaEye /> Ver Documento
                      </a>
                      {isEditing && (
                        <button className="ec-btn-remover" onClick={() => handleDelete(file.id)}>
                          <FaTrash /> Remover
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerExamesClinicos;
