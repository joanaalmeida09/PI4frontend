import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/historicoMedico.css';

const HistoricoMedico = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    condicoes_saude: '',
    medicamentos: '',
    alergias: '',
    cirurgias_ant: '',
    internamentos: '',
    gravidez: 'Nao' 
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

    // Fallback para localStorage (Wizard)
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

      // Se não tiver nome, buscar à API
      if (!nome) {
        api.get(`/pacientes/${id}`)
           .then(res => {
             const paciente = res.data.paciente || res.data;
             setNomePaciente(paciente.nome || "");
           })
           .catch(err => console.error("Erro ao buscar nome:", err));
      }

      // Carregar dados existentes se houver
      api.get(`/historico-medico/${id}`)
         .then(res => {
           const dados = res.data;
           if (dados) {
             setFormData({
               condicoes_saude: dados.condicoes_saude || '',
               medicamentos: dados.medicamentos || '',
               alergias: dados.alergias || '',
               cirurgias_ant: dados.cirurgias_ant || '',
               internamentos: dados.internamentos || '',
               gravidez: dados.gravidez ? 'Sim' : 'Nao'
             });
           }
         })
         .catch(err => console.log("Sem histórico médico anterior ou erro:", err));

    } else {
      console.warn("ID do perfil não fornecido");
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNext = async () => {
    if (!idPerfis) return;
    setLoading(true);
    try {
      const dataToSend = {
        ...formData,
        gravidez: formData.gravidez === 'Sim'
      };
      await api.post(`/pacientes/${idPerfis}/historico-medico`, dataToSend);
      
      if (location.state?.isEditMode) {
        navigate(`/backoffice/pacientes/${idPerfis}/historico-medico`);
      } else {
        navigate('/backoffice/pacientes/criar/exames-clinicos', { 
          state: { id_perfis: idPerfis, nome: nomePaciente } 
        });
      }
    } catch (error) {
      console.error("Erro ao guardar histórico médico:", error);
      alert("Erro ao guardar dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hm-container">
      {/* Banner Superior */}
      <div className="hm-banner">
        <button className="hm-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card do Formulário */}
      <div className="hm-form-card">
        {/* Header do Card */}
        <div className="hm-card-header">
          <div className="hm-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
            {getInitials(nomePaciente)}
          </div>
          <div className="hm-tabs-container">
            <div className="hm-tab active">Histórico Médico Geral</div>
            <div className="hm-passos-info">
              {!location.state?.isEditMode && <span>passos 4/9</span>}
              <div className="hm-buttons-group">
                {location.state?.isEditMode ? (
                  <>
                    <button 
                      type="button" 
                      className="hm-btn-anterior" 
                      onClick={() => navigate(`/backoffice/pacientes/${idPerfis}/historico-medico`)}
                      style={{ marginRight: '10px' }}
                    >
                      Cancelar edição
                    </button>
                    <button 
                      type="button" 
                      className="hm-btn-proximo" 
                      onClick={handleNext} 
                      disabled={loading}
                    >
                      {loading ? "A guardar..." : "Editar Perfil"}
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="hm-btn-proximo" onClick={handleNext} disabled={loading}>
                      {loading ? "A guardar..." : "Próximo"} <FaChevronRight style={{ marginLeft: '8px' }} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Formulário */}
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

export default HistoricoMedico;
