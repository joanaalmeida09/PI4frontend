import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaInfoCircle, FaChevronDown, FaEdit, FaSave } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/criarPaciente.css';

const VerPaciente = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [idPerfis, setIdPerfis] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    nome: '',
    data_nasc: '',
    id_estados_civis: '',
    n_utente: '',
    id_generos: '',
    profissao: '',
    nif: '',
    contacto_tel: '',
    email: '',
    morada: '',
    cod_postal: '',
    id_subsistemas_saude: ''
  });

  const [generos, setGeneros] = useState([]);
  const [estadosCivis, setEstadosCivis] = useState([]);
  const [subsistemas, setSubsistemas] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [genRes, estRes, subRes] = await Promise.all([
          api.get('/generos'),
          api.get('/estados-civis'),
          api.get('/subsistemas-saude')
        ]);
        setGeneros(genRes.data.generos || genRes.data);
        setEstadosCivis(estRes.data);
        setSubsistemas(subRes.data);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    // Tenta obter o ID do state (vindo da lista) ou do localStorage (se recarregou a página)
    let id = location.state?.id_perfis;
    
    if (!id) {
        // Tenta recuperar do localStorage se estivermos no fluxo de visualização
        const storedData = localStorage.getItem('paciente_wizard_data');
        if (storedData) {
            const parsed = JSON.parse(storedData);
            id = parsed.id_perfis;
        }
    }

    if (id) {
      setIdPerfis(id);
      // Guardar no localStorage para persistência
      localStorage.setItem('paciente_wizard_data', JSON.stringify({
        id_perfis: id,
        nome: formData.nome // Será atualizado quando os dados carregarem
      }));
      
      const fetchPaciente = async () => {
        try {
          const response = await api.get(`/pacientes/${id}`);
          const paciente = response.data.paciente || response.data;
          
          let dataNasc = paciente.data_nasc;
          if (dataNasc && dataNasc.includes('T')) {
            dataNasc = dataNasc.split('T')[0];
          }

          const newData = {
            nome: paciente.nome || '',
            data_nasc: dataNasc || '',
            id_estados_civis: paciente.id_estados_civis || '',
            n_utente: paciente.n_utente || '',
            id_generos: paciente.id_generos || '',
            profissao: paciente.profissao || '',
            nif: paciente.nif || '',
            contacto_tel: paciente.contacto_tel || '',
            email: paciente.Utilizador?.email || paciente.email || '',
            morada: paciente.morada || '',
            cod_postal: paciente.cod_postal || '',
            id_subsistemas_saude: paciente.id_subsistemas_saude || ''
          };
          
          setFormData(newData);
          
          // Atualizar localStorage com o nome correto
          localStorage.setItem('paciente_wizard_data', JSON.stringify({
            id_perfis: id,
            nome: newData.nome
          }));

        } catch (error) {
          console.error("Erro ao carregar dados do paciente:", error);
          alert("Erro ao carregar dados do paciente.");
          navigate('/backoffice/pacientes');
        }
      };
      fetchPaciente();
    } else {
        // Se não houver ID, volta para a lista
        navigate('/backoffice/pacientes');
    }
  }, [location.state, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'n_utente' || name === 'nif') {
      if (!/^\d*$/.test(value) || value.length > 9) {
        return;
      }
    }

    if (name === 'cod_postal') {
      let rawValue = value.replace(/\D/g, '');
      if (rawValue.length > 7) rawValue = rawValue.slice(0, 7);

      let formattedValue = rawValue;
      if (rawValue.length > 4) {
        formattedValue = `${rawValue.slice(0, 4)}-${rawValue.slice(4)}`;
      }
      
      setFormData(prev => ({ ...prev, [name]: formattedValue }));
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.nome || !formData.email || !formData.nif || !formData.n_utente || !formData.data_nasc || !formData.contacto_tel || !formData.morada || !formData.cod_postal) {
      alert("Por favor preencha os campos obrigatórios.");
      return false;
    }

    try {
      await api.put(`/pacientes/${idPerfis}`, formData);
      setIsEditing(false);
      
      // Atualizar localStorage
      localStorage.setItem('paciente_wizard_data', JSON.stringify({
        id_perfis: idPerfis,
        nome: formData.nome
      }));
      
      alert("Dados atualizados com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro ao atualizar paciente:", error);
      alert("Erro ao atualizar paciente: " + (error.response?.data?.message || error.message));
      return false;
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();
    
    // Se estiver em modo de edição, tenta guardar antes de avançar
    if (isEditing) {
        const saved = await handleSave();
        if (!saved) return; // Se falhar ao guardar, não avança
    }

    // Navegar para o próximo passo (VerHistoricoDentario - a criar futuramente)
    // Por enquanto, vou assumir que o próximo passo será algo como /backoffice/pacientes/ver/historico-dentario
    // Mas como ainda não existe, vou deixar comentado ou apontar para o mesmo do criar por enquanto, 
    // mas o ideal é ter rotas separadas para "ver".
    // O utilizador pediu para começar pelo verpaciente.jsx.
    // Vou apontar para uma rota hipotética de visualização.
    
    navigate('/backoffice/pacientes/ver/historico-dentario', { 
      state: { 
        id_perfis: idPerfis,
        nome: formData.nome 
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
    <div className="criar-paciente-container">
      <div className="banner-superior" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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

      <div className="form-card">
        <div className="card-header">
          <div className="avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
            {getInitials(formData.nome)}
          </div>
          <div className="tabs-container">
            <div className="tab active">Perfil</div>
            <div className="passos-info">
              <span>passos 1/9</span>
              
              <button type="button" className="btn-proximo" onClick={handleNext}>
                Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        </div>

        <form className="paciente-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-grid">
            <div className="form-group">
              <label>Nome Completo <span className="required">*</span></label>
              <input 
                type="text" 
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                maxLength="30"
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Data de Nascimento <span className="required">*</span></label>
              <input 
                type="date" 
                name="data_nasc"
                value={formData.data_nasc}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Estado Civil</label>
              <div className="select-wrapper">
                <select 
                  name="id_estados_civis"
                  value={formData.id_estados_civis}
                  onChange={handleChange}
                  className={`custom-select ${!isEditing ? 'input-disabled' : ''}`}
                  disabled={!isEditing}
                >
                  <option value="">Escolha uma opção</option>
                  {estadosCivis.map(ec => (
                    <option key={ec.id_estados_civis} value={ec.id_estados_civis}>
                      {ec.designacao}
                    </option>
                  ))}
                </select>
                <FaChevronDown className="select-icon" />
              </div>
            </div>

            <div className="form-group">
              <label>Nº Utente <span className="required">*</span></label>
              <input 
                type="text" 
                name="n_utente"
                value={formData.n_utente}
                onChange={handleChange}
                maxLength="9"
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Género</label>
              <div className="select-wrapper">
                <select 
                  name="id_generos"
                  value={formData.id_generos}
                  onChange={handleChange}
                  className={`custom-select ${!isEditing ? 'input-disabled' : ''}`}
                  disabled={!isEditing}
                >
                  <option value="">Escolha uma opção</option>
                  {generos.map(g => (
                    <option key={g.id_generos} value={g.id_generos}>
                      {g.designacao}
                    </option>
                  ))}
                </select>
                <FaChevronDown className="select-icon" />
              </div>
            </div>

            <div className="form-group">
              <label>Profissão</label>
              <input 
                type="text" 
                name="profissao"
                value={formData.profissao}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>NIF <span className="required">*</span></label>
              <input 
                type="text" 
                name="nif"
                value={formData.nif}
                onChange={handleChange}
                maxLength="9"
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Contacto Telefónico <span className="required">*</span></label>
              <input 
                type="text" 
                name="contacto_tel"
                value={formData.contacto_tel}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Email <span className="required">*</span></label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Morada <span className="required">*</span></label>
              <input 
                type="text" 
                name="morada"
                value={formData.morada}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Código Postal <span className="required">*</span></label>
              <input 
                type="text" 
                name="cod_postal"
                value={formData.cod_postal}
                onChange={handleChange}
                maxLength="8"
                disabled={!isEditing}
                className={!isEditing ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label>Subsistema de Saúde</label>
              <div className="select-wrapper">
                <select 
                  name="id_subsistemas_saude"
                  value={formData.id_subsistemas_saude}
                  onChange={handleChange}
                  className={`custom-select ${!isEditing ? 'input-disabled' : ''}`}
                  disabled={!isEditing}
                >
                  <option value="">Escolha uma opção</option>
                  {subsistemas.map(s => (
                    <option key={s.id_subsistemas_saude} value={s.id_subsistemas_saude}>
                      {s.designacao}
                    </option>
                  ))}
                </select>
                <FaChevronDown className="select-icon" />
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerPaciente;
