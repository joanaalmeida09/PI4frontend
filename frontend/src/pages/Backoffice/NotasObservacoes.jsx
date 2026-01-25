import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaPlus, FaRegEdit, FaPaperPlane } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/notasObservacoes.css';

const NotasObservacoes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [notas, setNotas] = useState("");
  const [currentNote, setCurrentNote] = useState("");
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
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
    } else {
      console.warn("Nenhum ID de perfil fornecido em NotasObservacoes.");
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
      // Scroll to bottom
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

  const handleCreatePatient = async () => {
    // Se houver uma nota por enviar no input, envia-a antes de finalizar
    if (currentNote.trim()) {
      await handleSendNote();
    }
    
    // Como os dados foram sendo guardados passo a passo, 
    // aqui apenas confirmamos a conclusão do processo.
    setIsSuccessModalOpen(true);
  };

  const handleCloseSuccessModal = () => {
    setIsSuccessModalOpen(false);
    // Limpar dados do wizard
    localStorage.removeItem('paciente_wizard_data');
    navigate('/backoffice/pacientes');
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
    <div className="no-container">
      {/* Banner Superior */}
      <div className="no-banner">
        <button className="no-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="no-form-card">
        {/* Header do Card */}
        <div className="no-card-header">
          <div className="no-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="no-tabs-container">
            <div className="no-tab">Notas e Observações</div>
            <div className="no-passos-info">
              <span>passos 9/9</span>
              <div className="no-buttons-group">
                <button type="button" className="no-btn-criar" onClick={handleCreatePatient}>
                  <FaPlus style={{ marginRight: '8px' }} /> Criar Paciente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="no-content">
          <div className="no-notes-display">
            {notas ? (
              notas.split('\n').map((line, index) => (
                <p key={index} className="no-note-line">
                  {line}
                </p>
              ))
            ) : (
              <div className="no-empty-message">
                <p>Sem notas registadas.</p>
              </div>
            )}
            <div ref={notesEndRef} />
          </div>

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
              <button className="no-send-btn" onClick={handleSendNote}>
                <FaPaperPlane className="no-send-icon" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Sucesso */}
      {isSuccessModalOpen && (
        <div className="no-modal-overlay">
          <div className="no-modal">
            <h2 className="no-modal-title">Adicionar Paciente</h2>
            <p className="no-modal-text">Foi adicionado o paciente com sucesso!</p>
            <button className="no-btn-fechar" onClick={handleCloseSuccessModal}>
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotasObservacoes;
