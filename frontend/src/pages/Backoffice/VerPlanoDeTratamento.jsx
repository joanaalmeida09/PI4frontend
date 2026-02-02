import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaCloudUploadAlt, FaFilePdf, FaCheckCircle, FaTrash, FaEye, FaEdit, FaSave, FaFolder } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/planoDeTratamento.css';

const VerPlanoDeTratamento = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Função para obter as iniciais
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
           .catch(err => console.error("Erro ao buscar nome:", err));
      }

      fetchPlans(id);
    } else {
        navigate('/backoffice/pacientes');
    }
  }, [location.state, navigate]);

  const fetchPlans = async (patientId) => {
    try {
      const res = await api.get(`/planos-tratamento/paciente/${patientId}`);
      if (res.data && res.data.planos) {
        setTreatmentPlans(res.data.planos.map(plano => ({
          id: plano.id_planos_tratamento,
          nome: plano.nome_plano || 'Plano de Tratamento',
          fileName: plano.nome_ficheiro || (plano.nome_plano ? (plano.nome_plano + '.pdf') : 'Ficheiro'),
          fileSize: 'N/A',
          status: 'Concluído',
          fileUrl: plano.ficheiro_url,
          date: plano.data_criacao ? new Date(plano.data_criacao).toLocaleDateString('pt-PT') : 'N/A',
          isStored: true // Flag para indicar que já está na BD
        })));
      }
    } catch (error) {
      console.error("Erro ao buscar planos:", error);
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setTreatmentPlans([...treatmentPlans, {
        id: Date.now(), // ID temporário
        nome: file.name.split('.')[0],
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(2) + ' KB',
        status: 'Pendente',
        file: file,
        isStored: false
      }]);
    }
    e.target.value = null;
  };

  const handleDelete = async (id, isStored) => {
    if (isStored) {
        if (window.confirm("Tem a certeza que deseja eliminar este plano?")) {
            try {
                await api.delete(`/planos-tratamento/${id}`);
                setTreatmentPlans(treatmentPlans.filter(plan => plan.id !== id));
            } catch (error) {
                console.error("Erro ao eliminar plano:", error);
                alert("Erro ao eliminar plano.");
            }
        }
    } else {
        // Se ainda não foi guardado, apenas remove da lista local
        setTreatmentPlans(treatmentPlans.filter(plan => plan.id !== id));
    }
  };

  const handleSave = async () => {
    if (!idPerfis) return false;

    setLoading(true);
    try {
      // Upload apenas dos novos planos
      for (const plan of treatmentPlans) {
        if (!plan.isStored && plan.file) {
            const formData = new FormData();
            formData.append('nome_plano', plan.nome);
            formData.append('observacoes', ''); 
            formData.append('file', plan.file);
            
            await api.post(`/pacientes/${idPerfis}/plano-tratamento`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        }
      }
      
      alert("Alterações guardadas com sucesso!");
      setIsEditing(false);
      fetchPlans(idPerfis); // Recarregar lista para atualizar IDs e status
      return true;
    } catch (error) {
        console.error("Erro ao guardar planos:", error);
        alert("Erro ao guardar alguns planos.");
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

    // Navegar para o próximo passo (VerHistoricoMedico - a criar futuramente)
    navigate('/backoffice/pacientes/ver/historico-medico', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  return (
    <div className="pt-container">
      <div className="pt-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="pt-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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

      <div className="pt-form-card">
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

        <div className="pt-content">
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
          />

          {isEditing && (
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
                    <FaCloudUploadAlt size={50} color="#D0D4D9" />
                    <span style={{ color: '#666', fontSize: '16px' }}>
                    {treatmentPlans.length > 0 ? "Adicionar outro plano" : "Anexar Plano de Tratamento (PDF ou Imagem)"}
                    </span>
                    <button type="button" onClick={handleAttachClick} className="pt-btn-anexar" style={{ marginTop: '10px' }}>
                    Escolher ficheiro
                    </button>
            </div>
          )}

          {treatmentPlans.length > 0 ? (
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
                        <FaCheckCircle size={14} style={{ color: '#27AE60' }} />
                        Concluído • {plan.date || new Date().toLocaleDateString('pt-PT')}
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
                      {isEditing && (
                        <button type="button" className="pt-btn-remover" onClick={() => handleDelete(plan.id, plan.isStored)}>
                            <FaTrash />
                            <span>Remover</span>
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !isEditing && (
                <div className="pt-empty-state">
                <p>Sem registo de planos de tratamento.</p>
                </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default VerPlanoDeTratamento;
