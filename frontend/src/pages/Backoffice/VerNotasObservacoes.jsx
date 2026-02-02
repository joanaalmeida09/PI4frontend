import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaPlus, FaRegEdit, FaPaperPlane, FaEdit, FaSave, FaCheckCircle, FaTrash } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/notasObservacoes.css';

const VerNotasObservacoes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [notas, setNotas] = useState("");
  const [currentNote, setCurrentNote] = useState("");
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const notesEndRef = useRef(null);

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
      fetchNotas(id);
    }
  }, [location.state]);

  const fetchNotas = async (id) => {
    try {
      const response = await api.get(`/pacientes/${id}`);
      const paciente = response.data.paciente || response.data;
      setNotas(paciente.notas || "");
      if (!nomePaciente && paciente.nome) {
        setNomePaciente(paciente.nome);
      }
    } catch (error) {
      console.error("Erro ao buscar notas:", error);
    }
  };

  const handleSendNote = async () => {
    if (!currentNote.trim() || !idPerfis) return;

    const timestamp = new Date().toLocaleString('pt-PT');
    const newNoteEntry = `[${timestamp}] ${currentNote}`;
    const updatedNotas = notas ? `${notas}\n\n${newNoteEntry}` : newNoteEntry;

    try {
      await api.put(`/pacientes/${idPerfis}/notas`, { notas: updatedNotas });
      setNotas(updatedNotas);
      setCurrentNote("");
      setTimeout(() => {
        notesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error("Erro ao guardar nota:", error);
      alert("Erro ao guardar nota.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendNote();
    }
  };

  const handleDeleteNote = async (index) => {
    if (!window.confirm("Tem a certeza que deseja eliminar esta nota?")) return;

    const notesArray = notas.split('\n\n');
    notesArray.splice(index, 1);
    const updatedNotas = notesArray.join('\n\n');

    try {
      await api.put(`/pacientes/${idPerfis}/notas`, { notas: updatedNotas });
      setNotas(updatedNotas);
    } catch (error) {
      console.error("Erro ao eliminar nota:", error);
      alert("Erro ao eliminar nota.");
    }
  };

  const handleBack = () => {
    navigate('/backoffice/pacientes/ver/dependentes', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  const handleFinish = async () => {
    if (currentNote.trim()) {
      await handleSendNote();
    }
    setIsSuccessModalOpen(true);
  };

  const handleCloseSuccessModal = () => {
    setIsSuccessModalOpen(false);
    localStorage.removeItem('paciente_wizard_data');
    navigate('/backoffice/pacientes');
  };

  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="no-container">
      <div className="no-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="no-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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
                      alert("Notas atualizadas com sucesso!");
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

      <div className="no-form-card">
        <div className="no-card-header">
          <div className="no-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="no-tabs-container">
            <div className="no-tab active">Notas e Observações</div>
            <div className="no-passos-info">
              <span>passos 9/9</span>
              <div className="no-buttons-group">
                <button type="button" className="no-btn-anterior" onClick={handleBack}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="no-content">
          <div className="no-notes-display">
            {notas ? (
              notas.split('\n\n').map((note, index) => (
                <div key={index} className="no-note-line-container">
                  <p className="no-note-line">
                    {note}
                  </p>
                  {isEditing && (
                    <button className="no-btn-delete-note" onClick={() => handleDeleteNote(index)}>
                      <FaTrash />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="no-empty-message">
                <p>Sem notas registadas.</p>
              </div>
            )}
            <div ref={notesEndRef} />
          </div>

          {isEditing && (
            <div className="no-input-area">
              <div className="no-input-container">
                <FaRegEdit className="no-input-icon" />
                <input 
                  type="text" 
                  className="no-input" 
                  placeholder="Adicionar notas e observações..." 
                  value={currentNote}
                  onChange={(e) => setCurrentNote(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button className="no-send-btn" onClick={handleSendNote} disabled={!currentNote.trim()}>
                  <FaPaperPlane className="no-send-icon" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {isSuccessModalOpen && (
        <div className="no-modal-overlay">
          <div className="no-modal">
            <div className="no-modal-icon">
              <FaCheckCircle />
            </div>
            <h2>Consulta de Paciente Concluída</h2>
            <p>As informações do paciente foram visualizadas e atualizadas com sucesso.</p>
            <button className="no-btn-ok" onClick={handleCloseSuccessModal}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerNotasObservacoes;
