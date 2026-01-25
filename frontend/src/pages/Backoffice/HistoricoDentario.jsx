import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilePdf, FaEye, FaTrash } from 'react-icons/fa';
import { api } from '../../services/api';
import axios from 'axios';
import '../../styles/historicoDentario.css';

const HistoricoDentario = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState(""); // Estado para o nome do paciente
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]); // Array de objetos { name, url }

  const [formData, setFormData] = useState({
    mot_consulta: '',
    cond_preexistentes: '',
    trat_ant: '',
    exp_anestesia: '',
    sensibilidade: '',
    ficheiro_consentimento_url: '' // URL(s) do ficheiro
  });

  // Função para obter as iniciais
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  useEffect(() => {
    // Tentar obter dados do location.state ou localStorage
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
      
      // Se não vier nome no state nem localStorage, tentar buscar à API
      if (!nome) {
        api.get(`/pacientes/${id}`)
           .then(res => {
             const paciente = res.data.paciente || res.data;
             if (paciente && paciente.nome) {
               setNomePaciente(paciente.nome);
               // Atualizar localStorage com o nome encontrado
               localStorage.setItem('paciente_wizard_data', JSON.stringify({
                 id_perfis: id,
                 nome: paciente.nome
               }));
             }
           })
           .catch(err => console.error("Erro ao buscar nome do paciente:", err));
      }
      
      // Se já houver URL do ficheiro, tentar popular o estado 'files'
      if (formData.ficheiro_consentimento_url && files.length === 0) {
        try {
          const urls = formData.ficheiro_consentimento_url.split(',');
          const initialFiles = urls.map(url => {
            const urlParts = url.split('/');
            const lastPart = urlParts[urlParts.length - 1];
            return {
              name: decodeURIComponent(lastPart) || "Ficheiro",
              url: url.trim()
            };
          });
          setFiles(initialFiles);
        } catch (e) {
          console.error("Erro ao processar ficheiros existentes", e);
        }
      }
    } else {
      console.warn("Nenhum ID de perfil fornecido.");
    }
  }, [location.state, navigate, formData.ficheiro_consentimento_url]);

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
      
      // Atualiza o formData imediatamente (opcional, mas bom para manter sincronizado)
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
      // Limpar o input para permitir carregar o mesmo ficheiro novamente se necessário
      e.target.value = null;
    }
  };

  const handleRemoveFile = (indexToRemove) => {
    setFiles(prev => {
      const newFiles = prev.filter((_, index) => index !== indexToRemove);
      // Atualizar formData
      const newUrls = newFiles.map(f => f.url).join(',');
      setFormData(f => ({ ...f, ficheiro_consentimento_url: newUrls }));
      return newFiles;
    });
  };

  const handleNext = async () => {
    if (!idPerfis) {
      alert("Erro: ID do paciente não encontrado.");
      return;
    }

    setLoading(true);
    try {
      // Atualizar o campo com todos os URLs e Nomes
      const finalFormData = {
        ...formData,
        ficheiro_consentimento_url: files.map(f => f.url).join(','),
        ficheiro_nomes: files.map(f => f.name).join(',')
      };

      await api.post(`/pacientes/${idPerfis}/historico-dentario`, finalFormData);
      
      alert("Histórico Dentário criado com sucesso!");
      
      navigate('/backoffice/pacientes/criar/plano-tratamento', { 
        state: { 
          id_perfis: idPerfis,
          nome: nomePaciente 
        } 
      });

    } catch (error) {
      console.error("Erro ao guardar histórico dentário:", error);
      // Mesmo com erro, navega para demonstração (remover em produção se necessário)
      navigate('/backoffice/pacientes/criar/plano-tratamento', { 
        state: { 
          id_perfis: idPerfis,
          nome: nomePaciente 
        } 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hd-container">
      {/* Banner Superior com Gradiente e Seta de Voltar */}
      <div className="hd-banner">
        <button className="hd-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card do Formulário */}
      <div className="hd-form-card">
        {/* Header do Card com Avatar e Tabs */}
        <div className="hd-card-header">
          <div className="hd-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
            {getInitials(nomePaciente)}
          </div>
          <div className="hd-tabs-container">
            <div className="hd-tab">Histórico Dentário</div>
            <div className="hd-passos-info">
              <span>passos 2/9</span>
              <div className="hd-buttons-group">
                <button type="button" className="hd-btn-proximo" onClick={handleNext} disabled={loading}>
                  {loading ? "A guardar..." : "Próximo"} <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Formulário */}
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
              />
            </div>

            <div className="hd-form-group">
              <label style={{ marginBottom: '8px' }}></label>
              
              {/* Área de Upload - Sempre visível para adicionar mais */}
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

              {/* Lista de Ficheiros Carregados */}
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
                            <span style={{width: '6px', height: '6px', borderRadius: '50%', background: '#27AE60'}}></span>
                            Carregado com sucesso
                          </span>
                        </div>
                      </div>
                      <div className="hd-file-actions">
                        <a 
                          href={file.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="hd-btn-ver"
                        >
                          <FaEye /> <span>Ver</span>
                        </a>

                        <a 
                          href={file.url.replace('/upload/', '/upload/fl_attachment/')} 
                          className="hd-btn-ver"
                          download
                        >
                          <FaFilePdf /> <span>Descarregar</span>
                        </a>

                        <button 
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="hd-btn-remover"
                        >
                          <FaTrash /> <span>Remover</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="hd-form-group">
              <label>Experiência com anestesias</label>
              <input 
                type="text" 
                name="exp_anestesia"
                value={formData.exp_anestesia}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            <div className="hd-form-group">
              <label>Sensibilidade ou dor</label>
              <input 
                type="text" 
                name="sensibilidade"
                value={formData.sensibilidade}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HistoricoDentario;
