import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaCloudUploadAlt, FaFilePdf, FaCheckCircle, FaTrash, FaEye } from 'react-icons/fa';
import '../../styles/planoDeTratamento.css';

const PlanoDeTratamento = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  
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
        fileSize: '60KB of 120KB', // Dados fictícios
        status: 'Concluído' // Status fictício
      }]);
    }
    // Reset do input para permitir selecionar o mesmo ficheiro novamente se necessário
    e.target.value = null;
  };

  const handleDelete = (id) => {
    setTreatmentPlans(treatmentPlans.filter(plan => plan.id !== id));
  };

  const handleNext = () => {
    alert("Plano de Tratamento guardado com sucesso!");
    navigate('/backoffice/pacientes/criar/historico-medico', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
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
          <div className="pt-avatar-placeholder"></div>
          <div className="pt-tabs-container">
            <div className="pt-tab">Plano de Tratamento</div>
            <div className="pt-passos-info">
              <span>passos 3/9</span>
              <div className="pt-buttons-group">
                <button type="button" className="pt-btn-proximo" onClick={handleNext}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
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
                <FaCloudUploadAlt size={50} color="#D0D4D9" />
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
                <div key={plan.id} className="pt-plan-item" style={{ 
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
                  <div className="pt-file-info" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div className="pt-file-icon-wrapper" style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%', 
                        backgroundColor: '#f0f2f5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <FaFilePdf size={20} color="#e74c3c" />
                    </div>
                    <div className="pt-file-details" style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="pt-file-name" style={{ fontWeight: '500', color: '#333' }}>{plan.fileName}</span>
                      <div className="pt-file-meta" style={{ fontSize: '12px', color: '#888', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span>{plan.fileSize}</span>
                        <span className="pt-status-concluido" style={{ color: '#27ae60', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <FaCheckCircle size={10} /> {plan.status}
                        </span>
                      </div>
                    </div>
                    <div className="pt-actions">
                      <div className="pt-action-btn" onClick={() => window.open(plan.fileUrl, '_blank')} title="Ver ficheiro">
                        <FaEye />
                      </div>
                      <div className="pt-action-btn delete" onClick={() => handleDelete(plan.id)} title="Eliminar">
                        <FaTrash />
                      </div>
                    </div>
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
