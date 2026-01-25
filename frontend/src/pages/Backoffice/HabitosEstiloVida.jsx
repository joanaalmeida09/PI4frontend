import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/habitosEstiloVida.css';

const HabitosEstiloVida = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [loading, setLoading] = useState(false);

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
    } else {
      console.warn("Nenhum ID de perfil fornecido em HabitosEstiloVida.");
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNext = async (e) => {
    e.preventDefault();
    
    if (!idPerfis) {
      alert("Erro: Paciente não identificado.");
      return;
    }

    setLoading(true);
    try {
      await api.post(`/pacientes/${idPerfis}/habitos`, formData);
      
      alert("Hábitos e Estilo de Vida guardados com sucesso!");
      navigate('/backoffice/pacientes/criar/historico-declaracoes', { 
        state: { 
          id_perfis: idPerfis,
          nome: nomePaciente 
        } 
      });
    } catch (error) {
      console.error("Erro ao guardar hábitos:", error);
      alert("Erro ao guardar dados.");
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
    <div className="hev-container">
      {/* Banner Superior */}
      <div className="hev-banner">
        <button className="hev-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="hev-form-card">
        {/* Header do Card */}
        <div className="hev-card-header">
          <div className="hev-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="hev-tabs-container">
            <div className="hev-tab">Hábitos e Estilo de Vida</div>
            <div className="hev-passos-info">
              <span>passos 6/9</span>
              <div className="hev-buttons-group">
                <button type="button" className="hev-btn-proximo" onClick={handleNext} disabled={loading}>
                  {loading ? "A guardar..." : "Próximo"} <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <form className="hev-form" onSubmit={(e) => e.preventDefault()}>
          <div className="hev-form-grid-full">
            <div className="hev-form-group">
              <label>Higiene Oral</label>
              <input 
                type="text" 
                name="higiene_oral"
                value={formData.higiene_oral}
                onChange={handleChange}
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
                placeholder="Escreva algo aqui..." 
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HabitosEstiloVida;
