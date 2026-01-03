import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilePdf, FaImage, FaCheckCircle, FaTrash, FaCloudUploadAlt, FaEye } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/examesClinicos.css';

const ExamesClinicos = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  
  const [files, setFiles] = useState([]);
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [uploading, setUploading] = useState(false);

  // Obter ID do paciente e carregar exames
  useEffect(() => {
    let id = location.state?.id_perfis;
    let nome = location.state?.nome;

    // Fallback para localStorage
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

      const fetchExames = async () => {
        try {
          const response = await api.get(`/exames-clinicos/${id}`);
          const examesFormatados = response.data.map(exame => ({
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
        }
      };

      fetchExames();
    } else {
      console.warn("Nenhum ID de perfil fornecido.");
      // Opcional: Redirecionar para a lista se não houver ID
      // navigate('/backoffice/pacientes');
    }
  }, [location.state]);

  const handleAttachClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!idPerfis) {
      alert("Erro: Paciente não identificado.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('ficheiro', file);
    formData.append('tipo_exame', 'Exame Clínico'); // Pode ser dinâmico se necessário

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
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Tem a certeza que deseja remover este exame?")) return;

    try {
      await api.delete(`/exames-clinicos/exame/${id}`);
      setFiles(files.filter(file => file.id !== id));
    } catch (error) {
      console.error("Erro ao apagar exame:", error);
      alert("Erro ao apagar exame.");
    }
  };

  const handleNext = () => {
    // Como os ficheiros são guardados imediatamente, apenas navegamos
    alert("Exames Clínicos verificados!");
    navigate('/backoffice/pacientes/criar/habitos', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  // Função para obter as iniciais
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="ec-container">
      {/* Banner Superior */}
      <div className="ec-banner">
        <button className="ec-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="ec-form-card">
        {/* Header do Card */}
        <div className="ec-card-header">
          <div className="ec-avatar-placeholder">
             {getInitials(nomePaciente)}
          </div>
          <div className="ec-tabs-container">
            <div className="ec-tab">Exames Clínicos</div>
            <div className="ec-passos-info">
              <span>passos 5/9</span>
              <div className="ec-buttons-group">
                <button type="button" className="ec-btn-proximo" onClick={handleNext}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="ec-content">
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
          />

          {/* Área de Upload estilo HistoricoDentario */}
          <div className="ec-file-upload-wrapper" style={{ 
              border: '2px dashed #ccc', 
              borderRadius: '8px', 
              padding: '30px', 
              textAlign: 'center',
              marginBottom: files.length > 0 ? '20px' : '0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '15px',
              backgroundColor: '#fafafa'
           }}>
                <FaCloudUploadAlt size={50} color="#D0D4D9" />
                <span style={{ color: '#666', fontSize: '16px' }}>
                  {files.length > 0 ? "Adicionar outro exame" : "Anexar Exame Clínico (PDF ou Imagem)"}
                </span>
                <button type="button" onClick={handleAttachClick} className="ec-btn-anexar" style={{ marginTop: '10px' }}>
                  {uploading ? "A carregar..." : "Escolher ficheiro"}
                </button>
           </div>

          {files.length > 0 && (
            <div className="ec-files-list">
              {files.map((file) => (
                <div key={file.id} className="ec-file-item" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '15px',
                    border: '1px solid #eee',
                    borderRadius: '8px',
                    marginTop: '10px',
                    backgroundColor: '#fff',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  <div className="ec-file-info" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div className="ec-file-icon-wrapper" style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%', 
                        backgroundColor: '#f0f2f5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {file.type === 'pdf' ? (
                            <FaFilePdf size={20} color="#e74c3c" />
                        ) : (
                            <FaImage size={20} color="#3498db" />
                        )}
                    </div>
                    <div className="ec-file-details" style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="ec-file-name" style={{ fontWeight: '500', color: '#333' }}>{file.name}</span>
                      <div className="ec-file-meta" style={{ fontSize: '12px', color: '#888', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className="ec-status-concluido" style={{ color: '#27ae60', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <FaCheckCircle size={10} /> {file.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ec-actions" style={{ display: 'flex', gap: '15px' }}>
                    <a 
                        href={file.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ 
                          color: '#3498db', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '5px',
                          borderRadius: '4px',
                          transition: 'background-color 0.2s'
                        }}
                        title="Ver"
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f7fa'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <FaEye size={20} />
                    </a>
                    <button 
                      onClick={() => handleDelete(file.id)} 
                      style={{ 
                        border: 'none', 
                        background: 'none', 
                        cursor: 'pointer', 
                        color: '#e74c3c', 
                        padding: '5px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '4px',
                        transition: 'background-color 0.2s'
                      }} 
                      title="Remover"
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fce8e6'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <FaTrash size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamesClinicos;
