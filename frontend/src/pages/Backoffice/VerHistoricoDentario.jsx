import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilePdf, FaEye, FaEdit, FaSave, FaTrash, FaCheckCircle, FaDownload } from 'react-icons/fa';
import { api } from '../../services/api';
import axios from 'axios';
import '../../styles/historicoDentario.css';

const VerHistoricoDentario = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    mot_consulta: '',
    cond_preexistentes: '',
    trat_ant: '',
    exp_anestesia: '',
    sensibilidade: '',
    ficheiro_consentimento_url: ''
  });

  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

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
      
      if (!nome) {
        api.get(`/pacientes/${id}`)
           .then(res => {
             const paciente = res.data.paciente || res.data;
             if (paciente && paciente.nome) {
               setNomePaciente(paciente.nome);
               localStorage.setItem('paciente_wizard_data', JSON.stringify({
                 id_perfis: id,
                 nome: paciente.nome
               }));
             }
           })
           .catch(err => console.error("Erro ao buscar nome do paciente:", err));
      }

      // Fetch existing dental history
      const fetchHistorico = async () => {
        try {
          const response = await api.get(`/historico-dentario/${id}`);
          const historico = response.data;
          
          if (historico) {
            setFormData({
              mot_consulta: historico.mot_consulta || '',
              cond_preexistentes: historico.cond_preexistentes || '',
              trat_ant: historico.trat_ant || '',
              exp_anestesia: historico.exp_anestesia || '',
              sensibilidade: historico.sensibilidade || '',
              ficheiro_consentimento_url: historico.ficheiro_consentimento_url || ''
            });

            if (historico.ficheiro_consentimento_url) {
              const urls = historico.ficheiro_consentimento_url.split(',');
              const names = historico.ficheiro_nomes ? historico.ficheiro_nomes.split(',') : [];
              
              const initialFiles = urls.map((url, index) => {
                // Se tivermos o nome guardado, usamos. Se não, tentamos extrair da URL.
                let fileName = "Ficheiro";
                if (names[index]) {
                    fileName = names[index];
                } else {
                    const urlParts = url.split('/');
                    const lastPart = urlParts[urlParts.length - 1];
                    fileName = decodeURIComponent(lastPart) || "Ficheiro";
                }

                return {
                  name: fileName,
                  url: url.trim()
                };
              });
              setFiles(initialFiles);
            }
          }
        } catch (error) {
          console.error("Erro ao buscar histórico dentário:", error);
          // Se der 404, é normal se ainda não tiver histórico, mantemos vazio
        }
      };
      fetchHistorico();

    } else {
      navigate('/backoffice/pacientes');
    }
  }, [location.state, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);

    const data = new FormData();
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      alert("Erro de configuração: Faltam as chaves do Cloudinary no ficheiro .env");
      setUploading(false);
      return;
    }

    data.append("file", file);
    data.append("upload_preset", uploadPreset);
    data.append("cloud_name", cloudName);

    try {
      const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        data
      );

      const newFile = {
        name: file.name,
        url: res.data.secure_url
      };

      setFiles(prev => [...prev, newFile]);
      
      setFormData(prev => ({
        ...prev,
        ficheiro_consentimento_url: prev.ficheiro_consentimento_url 
          ? `${prev.ficheiro_consentimento_url},${res.data.secure_url}`
          : res.data.secure_url
      }));

    } catch (error) {
      console.error("Erro no upload:", error);
      alert("Erro ao carregar ficheiro. Verifique as configurações do Cloudinary.");
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  const handleRemoveFile = (indexToRemove) => {
    if (window.confirm("Tem a certeza que deseja remover este ficheiro?")) {
      setFiles(prev => {
        const newFiles = prev.filter((_, index) => index !== indexToRemove);
        const newUrls = newFiles.map(f => f.url).join(',');
        setFormData(f => ({ ...f, ficheiro_consentimento_url: newUrls }));
        return newFiles;
      });
    }
  };

  const handleSave = async () => {
    if (!idPerfis) return false;

    setLoading(true);
    try {
      const finalFormData = {
        ...formData,
        ficheiro_consentimento_url: files.map(f => f.url).join(','),
        ficheiro_nomes: files.map(f => f.name).join(',')
      };

      // Tenta atualizar (PUT) ou criar (POST) se não existir
      // Assumindo que o backend lida com upsert ou temos endpoints separados
      // Vou tentar PUT primeiro, se falhar 404 tento POST, ou uso POST se o backend suportar upsert
      // Para simplificar, vou usar POST que no controller original faz create. 
      // Se precisar de update, o backend deve suportar ou ter endpoint especifico.
      // Vou assumir que o POST atualiza se já existir (comum em wizards) ou criar um endpoint PUT se necessário.
      // Verificando o padrão REST, PUT seria ideal para update.
      
      await api.post(`/pacientes/${idPerfis}/historico-dentario`, finalFormData);
      
      alert("Histórico Dentário atualizado com sucesso!");
      setIsEditing(false);
      return true;

    } catch (error) {
      console.error("Erro ao guardar histórico dentário:", error);
      alert("Erro ao guardar histórico dentário.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (isEditing) {
        const saved = await handleSave();
        if (!saved) return;
    }

    // Navegar para o próximo passo (VerPlanoTratamento - a criar futuramente)
    navigate('/backoffice/pacientes/ver/plano-tratamento', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  return (
    <div className="hd-container">
      <div className="hd-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="hd-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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
                      handleSave();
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

      <div className="hd-form-card">
        <div className="hd-card-header">
          <div className="hd-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
            {getInitials(nomePaciente)}
          </div>
          <div className="hd-tabs-container">
            <div className="hd-tab">Histórico Dentário</div>
            <div className="hd-passos-info">
              <span>passos 2/9</span>
              <button type="button" className="hd-btn-proximo" onClick={handleNext} disabled={loading}>
                {loading ? "A guardar..." : "Próximo"} <FaChevronRight style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        </div>

        <form className="hd-form" onSubmit={(e) => e.preventDefault()}>
          <div className="hd-form-grid-full">
            <div className="hd-form-group">
              <label>Motivo da primeira consulta</label>
              <input 
                type="text" 
                name="mot_consulta"
                value={formData.mot_consulta}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hd-form-group">
              <label>Condições pré-existente</label>
              <input 
                type="text" 
                name="cond_preexistentes"
                value={formData.cond_preexistentes}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hd-form-group">
              <label>Tratamentos anteriores</label>
              <input 
                type="text" 
                name="trat_ant"
                value={formData.trat_ant}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hd-form-group">
              <label style={{ marginBottom: '8px' }}></label>
              
              {isEditing && (
                <div className="hd-file-upload-wrapper" style={{ marginBottom: files.length > 0 ? '15px' : '0' }}>
                    <FaFilePdf size={40} color="#D0D4D9" />
                    <span>
                    {files.length > 0 ? "Adicionar outro ficheiro" : "Anexar ficheiro de tratamentos anteriores (PDF até 10 MB)"}
                    </span>
                    <label htmlFor="file-upload" className="hd-btn-procurar">
                    {uploading ? "A carregar..." : "Escolher ficheiro"}
                    </label>
                    <input 
                    id="file-upload" 
                    type="file" 
                    accept=".pdf, .doc, .docx, image/*" 
                    onChange={handleFileUpload} 
                    style={{ display: 'none' }} 
                    />
                </div>
              )}

              {files.length > 0 && (
                <div className="hd-files-list">
                  {files.map((file, index) => (
                    <div key={index} className="hd-file-preview" style={{ marginTop: '10px' }}>
                      <div className="hd-file-info">
                        <div className="hd-file-icon-wrapper">
                          <FaFilePdf size={20} />
                        </div>
                        <div className="hd-file-details">
                          <span className="hd-file-name">{file.name}</span>
                          <span className="hd-file-status">
                            <FaCheckCircle size={14} style={{ color: '#27AE60' }} />
                            Concluído • {file.date || new Date().toLocaleDateString('pt-PT')}
                          </span>
                        </div>
                      </div>
                      <div className="hd-file-actions">
                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="hd-btn-ver">
                          <FaEye />
                          <span>Ver</span>
                        </a>
                        <a href={file.url} download className="hd-btn-descarregar">
                          <FaDownload />
                          <span>Descarregar</span>
                        </a>
                        {isEditing && (
                            <button type="button" className="hd-btn-remover" onClick={() => handleRemoveFile(index)}>
                              <FaTrash />
                              <span>Remover</span>
                            </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="hd-form-group">
              <label>Experiência com anestesia</label>
              <input 
                type="text" 
                name="exp_anestesia"
                value={formData.exp_anestesia}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hd-form-group">
              <label>Sensibilidade dentária</label>
              <input 
                type="text" 
                name="sensibilidade"
                value={formData.sensibilidade}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerHistoricoDentario;
