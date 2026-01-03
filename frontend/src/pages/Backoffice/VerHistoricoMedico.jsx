import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaChevronLeft } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/historicoMedico.css';

const VerHistoricoMedico = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // ID do paciente
  const [nomePaciente, setNomePaciente] = useState("");
  const [formData, setFormData] = useState({
    condicoes_saude: '',
    medicamentos: '',
    alergias: '',
    cirurgias: '',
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
    if (id) {
      // Buscar nome do paciente
      api.get(`/pacientes/${id}`)
         .then(res => {
           const paciente = res.data.paciente || res.data;
           setNomePaciente(paciente.nome || "");
         })
         .catch(err => console.error("Erro ao buscar nome:", err));

      // Carregar dados existentes
      api.get(`/pacientes/${id}/historico-medico`)
         .then(res => {
           const dados = res.data;
           if (dados) {
             setFormData({
               condicoes_saude: dados.condicoes_saude || 'Não tem',
               medicamentos: dados.medicamentos || 'De momento nenhum',
               alergias: dados.alergias || 'Não',
               cirurgias: dados.cirurgias || 'Não',
               internamentos: dados.internamentos || 'Não',
               gravidez: dados.gravidez || 'Não'
             });
           }
         })
         .catch(err => console.log("Sem histórico médico anterior ou erro:", err));
    }
  }, [id]);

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
          <div className="hm-avatar-placeholder">
            {getInitials(nomePaciente)}
          </div>
          <div className="hm-tabs-container">
            <div className="hm-tab active">Histórico Médico Geral</div>
          </div>
        </div>

        {/* Formulário (Read Only) */}
        <form className="hm-form" onSubmit={(e) => e.preventDefault()}>
          <div className="hm-form-grid-full">
            <div className="hm-form-group">
              <label>Condições de saúde pré-existentes</label>
              <div className="hm-read-only-field">{formData.condicoes_saude}</div>
            </div>

            <div className="hm-form-group">
              <label>Medicamentos em uso</label>
              <div className="hm-read-only-field">{formData.medicamentos}</div>
            </div>

            <div className="hm-form-group">
              <label>Alergias</label>
              <div className="hm-read-only-field">{formData.alergias}</div>
            </div>

            <div className="hm-form-group">
              <label>Cirurgias anteriores</label>
              <div className="hm-read-only-field">{formData.cirurgias}</div>
            </div>

            <div className="hm-form-group">
              <label>Internamentos</label>
              <div className="hm-read-only-field">{formData.internamentos}</div>
            </div>

            <div className="hm-form-group">
              <label>Gravidez atual</label>
              <div className="hm-read-only-field">{formData.gravidez}</div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerHistoricoMedico;
