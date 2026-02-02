import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaCloudUploadAlt, FaFilePdf, FaCheckCircle, FaTrash, FaEye } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/planoDeTratamento.css';

const PlanoDeTratamento = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");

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
    } else {
      console.warn("Nenhum ID de perfil fornecido em PlanoDeTratamento.");
    }
  }, [location.state]);

  // Função para simular o clique no input de ficheiro
  const handleAttachClick = () => {
    fileInputRef.current.click();
  };

  // Função chamada quando um ficheiro é selecionado
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Adiciona o novo plano diretamente à lista
      setTreatmentPlans([...treatmentPlans, {
        id: Date.now(),
        nome: file.name.split('.')[0], // Usa o nome do ficheiro como título do plano
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(2) + ' KB',
        status: 'Concluído',
        file: file, // Guarda o objeto File para upload
        fileUrl: URL.createObjectURL(file), // URL temporária para visualização
        date: new Date().toLocaleDateString('pt-PT')
      }]);
    }
    // Reset do input para permitir selecionar o mesmo ficheiro novamente se necessário
    e.target.value = null;
  };

  const handleDelete = (id) => {
    setTreatmentPlans(treatmentPlans.filter(plan => plan.id !== id));
  };

  const handleNext = async () => {
    if (!idPerfis) {
        alert("Erro: ID do paciente não encontrado.");
        return;
    }

    setLoading(true);
    try {
      // Upload de cada plano
      for (const plan of treatmentPlans) {
        if (plan.file) {
            const formData = new FormData();
            formData.append('nome_plano', plan.nome);
            formData.append('observacoes', ''); 
            formData.append('file', plan.file);
            
            await api.post(`/pacientes/${idPerfis}/plano-tratamento`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        }
      }
      
      alert("Planos de Tratamento guardados com sucesso!");
      navigate('/backoffice/pacientes/criar/historico-medico', { 
        state: { 
          id_perfis: idPerfis,
          nome: nomePaciente 
        } 
      });
    } catch (error) {
        console.error("Erro ao guardar planos:", error);
        alert("Erro ao guardar alguns planos.");
    } finally {
        setLoading(false);
    }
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
    <div className="pt-container">
      {/* Banner Superior */}
      <div className="pt-banner">
        <button className="pt-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="pt-form-card">
        {/* Header do Card */}
        <div className="pt-card-header">
          <div className="pt-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="pt-tabs-container">
            <div className="pt-tab">Plano de Tratamento</div>
            <div className="pt-passos-info">
              <span>passos 3/9</span>
              <div className="pt-buttons-group">
                <button type="button" className="pt-btn-proximo" onClick={handleNext} disabled={loading}>
                  {loading ? "A guardar..." : "Próximo"} <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="pt-content">
          {/* Input de ficheiro oculto */}
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
          />

          {/* Área de Upload estilo HistoricoDentario */}
          <div className="pt-file-upload-wrapper" style={{ 
              border: '2px dashed #ccc', 
              borderRadius: '8px', 
              padding: '30px', 
              textAlign: 'center',
              marginBottom: treatmentPlans.length > 0 ? '20px' : '0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '15px',
              backgroundColor: '#fafafa'
           }}>
                <FaCloudUploadAlt className="pt-upload-icon" size={50} />
                <span style={{ color: '#666', fontSize: '16px' }}>
                  {treatmentPlans.length > 0 ? "Adicionar outro plano" : "Anexar Plano de Tratamento (PDF ou Imagem)"}
                </span>
                <button type="button" onClick={handleAttachClick} className="pt-btn-anexar" style={{ marginTop: '10px' }}>
                  Escolher ficheiro
                </button>
           </div>

          {/* Lista de Planos */}
          {treatmentPlans.length > 0 && (
            <div className="pt-plans-list">
              {treatmentPlans.map((plan) => (
                <div key={plan.id} className="pt-file-preview">
                  <div className="pt-file-info">
                    <div className="pt-file-icon-wrapper">
                        <FaFilePdf size={20} />
                    </div>
                    <div className="pt-file-details">
                      <span className="pt-file-name">{plan.fileName}</span>
                      <span className="pt-file-status">
                        <FaCheckCircle size={14} style={{ color: plan.status === 'Concluído' ? '#27AE60' : '#F59E0B' }} />
                        {plan.status} • {plan.date || new Date().toLocaleDateString('pt-PT')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="pt-file-actions">
                      {plan.fileUrl && (
                        <a href={plan.fileUrl} target="_blank" rel="noopener noreferrer" className="pt-btn-ver">
                          <FaEye />
                          <span>Ver Documento</span>
                        </a>
                      )}
                      <button type="button" className="pt-btn-remover" onClick={() => handleDelete(plan.id)}>
                          <FaTrash />
                          <span>Remover</span>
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

export default PlanoDeTratamento;
