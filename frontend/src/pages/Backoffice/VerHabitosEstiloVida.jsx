import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaEdit, FaSave } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/habitosEstiloVida.css';

const VerHabitosEstiloVida = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    higiene_oral: '',
    alimentacao: '',
    consumo_substancias: '',
    bruxismo: '',
    ativ_desportiva: ''
  });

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
      fetchHabitos(id);
    }
  }, [location.state]);

  const fetchHabitos = async (id) => {
    try {
      setLoading(true);
      const response = await api.get(`/habitos/${id}`);
      if (response.data) {
        setFormData({
          higiene_oral: response.data.higiene_oral || '',
          alimentacao: response.data.alimentacao || '',
          consumo_substancias: response.data.consumo_substancias || '',
          bruxismo: response.data.bruxismo || '',
          ativ_desportiva: response.data.ativ_desportiva || ''
        });
      }
    } catch (error) {
      console.error("Erro ao buscar hábitos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!idPerfis) return false;

    setLoading(true);
    try {
      await api.post(`/habitos/${idPerfis}`, formData);
      alert("Hábitos e Estilo de Vida atualizados com sucesso!");
      setIsEditing(false);
      return true;
    } catch (error) {
      console.error("Erro ao guardar hábitos:", error);
      alert("Erro ao guardar dados.");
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

    navigate('/backoffice/pacientes/ver/historico-declaracoes', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
  };

  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="hev-container">
      <div className="hev-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="hev-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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
                padding: '8px 20px', 
                borderRadius: '6px', 
                fontWeight: '600', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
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
                  padding: '8px 20px', 
                  borderRadius: '6px', 
                  fontWeight: '600', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px'
              }}
          >
              {isEditing ? <><FaSave /> Guardar</> : <><FaEdit /> Editar Perfil</>}
          </button>
        </div>
      </div>

      <div className="hev-form-card">
        <div className="hev-card-header">
          <div className="hev-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="hev-tabs-container">
            <div className="hev-tab active">Hábitos e Estilo de Vida</div>
            <div className="hev-passos-info">
              <span>passos 6/9</span>
              <button type="button" className="hev-btn-proximo" onClick={handleNext} disabled={loading}>
                {loading ? "A guardar..." : "Próximo"} <FaChevronRight style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        </div>

        <form className="hev-form" onSubmit={(e) => e.preventDefault()}>
          <div className="hev-form-grid-full">
            <div className="hev-form-group">
              <label>Higiene Oral</label>
              <input 
                type="text" 
                name="higiene_oral"
                value={formData.higiene_oral}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            <div className="hev-form-group">
              <label>Alimentação</label>
              <input 
                type="text" 
                name="alimentacao"
                value={formData.alimentacao}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            <div className="hev-form-group">
              <label>Consumo de Substâncias</label>
              <input 
                type="text" 
                name="consumo_substancias"
                value={formData.consumo_substancias}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            <div className="hev-form-group">
              <label>Bruxismo</label>
              <input 
                type="text" 
                name="bruxismo"
                value={formData.bruxismo}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            <div className="hev-form-group">
              <label>Atividade Desportiva</label>
              <input 
                type="text" 
                name="ativ_desportiva"
                value={formData.ativ_desportiva}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Escreva algo aqui..." 
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerHabitosEstiloVida;
