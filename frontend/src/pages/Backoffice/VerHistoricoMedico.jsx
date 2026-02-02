import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaEdit, FaSave } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/historicoMedico.css';

const VerHistoricoMedico = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    condicoes_saude: '',
    medicamentos: '',
    alergias: '',
    cirurgias_ant: '',
    internamentos: '',
    gravidez: ''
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

      // Carregar dados existentes
      const fetchHistorico = async () => {
        try {
          console.log("A procurar histórico para ID:", id);
          const response = await api.get(`/historico-medico/${id}`);
          const historico = response.data;
          console.log("Dados recebidos do backend:", historico);
          
          if (historico) {
            setFormData({
              condicoes_saude: historico.condicoes_saude || '',
              medicamentos: historico.medicamentos || '',
              alergias: historico.alergias || '',
              cirurgias_ant: historico.cirurgias_ant || '',
              internamentos: historico.internamentos || '',
              gravidez: (historico.gravidez === true || historico.gravidez === 'true') ? 'Sim' : 'Nao'
            });
          }
        } catch (error) {
          console.error("Erro ao buscar histórico médico:", error);
        }
      };
      fetchHistorico();
    } else {
      navigate('/backoffice/pacientes');
    }
  }, [location.state, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: value 
    }));
  };

  const handleSave = async () => {
    if (!idPerfis) return false;

    setLoading(true);
    try {
      const dataToSend = {
        ...formData,
        gravidez: formData.gravidez === 'Sim'
      };
      await api.post(`/pacientes/${idPerfis}/historico-medico`, dataToSend);
      alert("Histórico Médico atualizado com sucesso!");
      setIsEditing(false);
      return true;
    } catch (error) {
      console.error("Erro ao guardar histórico médico:", error);
      alert("Erro ao guardar histórico médico.");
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

    // Navegar para o próximo passo (Exames Clínicos)
    navigate('/backoffice/pacientes/ver/exames-clinicos', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  return (
    <div className="hm-container">
      <div className="hm-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="hm-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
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

      <div className="hm-form-card">
        <div className="hm-card-header">
          <div className="hm-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
            {getInitials(nomePaciente)}
          </div>
          <div className="hm-tabs-container">
            <div className="hm-tab active">Histórico Médico</div>
            <div className="hm-passos-info">
              <span>passos 4/9</span>
              <button type="button" className="hm-btn-proximo" onClick={handleNext} disabled={loading}>
                {loading ? "A guardar..." : "Próximo"} <FaChevronRight style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        </div>

        <form className="hm-form" onSubmit={(e) => e.preventDefault()}>
          <div className="hm-form-grid-full">
            <div className="hm-form-group">
              <label>Condições de saúde pré-existentes</label>
              <input 
                type="text" 
                name="condicoes_saude"
                value={formData.condicoes_saude}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hm-form-group">
              <label>Medicamentos em uso</label>
              <input 
                type="text" 
                name="medicamentos"
                value={formData.medicamentos}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hm-form-group">
              <label>Alergias</label>
              <input 
                type="text" 
                name="alergias"
                value={formData.alergias}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hm-form-group">
              <label>Cirurgias anteriores</label>
              <input 
                type="text" 
                name="cirurgias_ant"
                value={formData.cirurgias_ant}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hm-form-group">
              <label>Internamentos</label>
              <input 
                type="text" 
                name="internamentos"
                value={formData.internamentos}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="hm-form-group">
              <label>Gravidez atual</label>
              <div className="hm-radio-group">
                <label className="hm-radio-label">
                  <input 
                    type="radio" 
                    name="gravidez" 
                    value="Sim"
                    checked={formData.gravidez === 'Sim'}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="hm-radio-input" 
                  />
                  Sim
                </label>
                <label className="hm-radio-label">
                  <input 
                    type="radio" 
                    name="gravidez" 
                    value="Nao"
                    checked={formData.gravidez === 'Nao'}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="hm-radio-input" 
                  />
                  Não
                </label>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerHistoricoMedico;
