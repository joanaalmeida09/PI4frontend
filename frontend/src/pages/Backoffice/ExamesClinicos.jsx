import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilePdf, FaImage, FaCheckCircle, FaTrash, FaCloudUploadAlt, FaEye } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/examesClinicos.css';

const ExamesClinicos = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [files, setFiles] = useState([]);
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

  // Função para obter as iniciais
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  useEffect(() => {
    if (location.state && location.state.id_perfis) {
      setIdPerfis(location.state.id_perfis);
      if (location.state.nome) {
        setNomePaciente(location.state.nome);
      } else {
        api.get(`/pacientes/${location.state.id_perfis}`)
           .then(res => {
             const paciente = res.data.paciente || res.data;
             setNomePaciente(paciente.nome || "");
           })
           .catch(err => console.error("Erro ao buscar nome:", err));
      }

      fetchExams(location.state.id_perfis);
    }
  }, [location.state]);

  const fetchExams = async (id) => {
    try {
      const res = await api.get(`/pacientes/${id}/exames`);
      if (res.data) {
        const exames = Array.isArray(res.data) ? res.data : (res.data.exames || []);
        setFiles(exames.map(exame => ({
          id: exame.id_exames_clinicos || exame.id,
          name: exame.nome || exame.filename || exame.nome_ficheiro || 'Exame',
          size: exame.filesize || 'N/A',
          type: (exame.filename && exame.filename.endsWith('.pdf')) || (exame.nome_ficheiro && exame.nome_ficheiro.endsWith('.pdf')) ? 'pdf' : 'image',
          status: exame.status || 'Concluído',
          url: exame.ficheiro_url
        })));
      }
    } catch (error) {
      console.error("Erro ao buscar exames:", error);
    }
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
      formData.append('tipo_exame', newFile.name); // Usar nome como tipo por defeito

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
    if (location.state?.isEditMode) {
      navigate(`/backoffice/pacientes/${idPerfis}/exames-clinicos`);
    } else {
      navigate('/backoffice/pacientes/criar/habitos', { state: { id_perfis: idPerfis, nome: nomePaciente } });
    }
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
          <div className="ec-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#666', fontWeight: 'bold' }}>
            {getInitials(nomePaciente)}
          </div>
          <div className="ec-tabs-container">
            <div className="ec-tab active">Exames Clínicos</div>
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
          <div className="ec-file-upload-wrapper" style={{ marginBottom: files.length > 0 ? '20px' : '0' }}>
            <FaCloudUploadAlt size={40} color="#D0D4D9" />
            <span>
              {files.length > 0 ? "Adicionar outro exame ou documento" : "Anexar exames clínicos ou documentos (PDF ou Imagem)"}
            </span>
            <button type="button" onClick={handleAttachClick} className="ec-btn-procurar">
              {uploading ? "A carregar..." : "Escolher ficheiro"}
            </button>
          </div>

          <div className="ec-files-list" style={{ overflowY: 'auto', flex: 1 }}>
            {files.length === 0 ? (
              <div className="ec-empty-state">
                <p>Nenhum exame clínico registado.</p>
              </div>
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
                    <button className="ec-btn-remover" onClick={() => handleDelete(file.id)}>
                      <FaTrash /> Remover
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamesClinicos;
