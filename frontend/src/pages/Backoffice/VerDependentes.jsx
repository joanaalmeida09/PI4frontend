import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaTrash, FaUserPlus, FaTimes, FaEllipsisH, FaEdit, FaSave } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/dependentes.css';

const VerDependentes = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [dependentes, setDependentes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDependentId, setSelectedDependentId] = useState(null);

  // Dropdown data
  const [generos, setGeneros] = useState([]);
  const [estadosCivis, setEstadosCivis] = useState([]);
  const [subsistemas, setSubsistemas] = useState([]);
  const [parentescos, setParentescos] = useState([]);
  const [responsavelData, setResponsavelData] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    data_nasc: '',
    id_estado_civil: '',
    n_utente: '',
    id_genero: '',
    profissao: '',
    nif: '',
    contacto_tel: '',
    email_responsavel: '',
    morada: '',
    cod_postal: '',
    id_subsistemas_saude: '',
    id_parentesco: ''
  });

  // Load Patient ID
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
      fetchDependentes(id);
      fetchResponsavelData(id);
    }
  }, [location.state]);

  const fetchResponsavelData = async (id) => {
    try {
      const response = await api.get(`/pacientes/${id}`);
      setResponsavelData(response.data.paciente);
    } catch (error) {
      console.error("Erro ao buscar dados do responsável:", error);
    }
  };

  // Load Dropdowns
  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [genRes, estRes, subRes, parRes] = await Promise.all([
          api.get('/generos'),
          api.get('/estados-civis'),
          api.get('/subsistemas-saude'),
          api.get('/dependentes/tipos-parentesco')
        ]);

        setGeneros(genRes.data.generos || []);
        setEstadosCivis(estRes.data || []);
        setSubsistemas(subRes.data || []);
        setParentescos(parRes.data || []);
      } catch (error) {
        console.error("Erro ao carregar opções:", error);
      }
    };
    fetchDropdowns();
  }, []);

  const fetchDependentes = async (id) => {
    try {
      const response = await api.get(`/dependentes/${id}`);
      setDependentes(response.data.dependentes || []);
    } catch (error) {
      console.error("Erro ao buscar dependentes:", error);
    }
  };

  const handleOpenModal = () => {
    setSelectedDependentId(null);
    // Pre-fill with responsible's data for new dependents
    const emailResp = responsavelData?.Utilizador?.email || responsavelData?.Utilizadores?.email || '';
    setFormData({
      nome: '',
      data_nasc: '',
      id_estado_civil: '',
      n_utente: '',
      id_genero: '',
      profissao: '',
      nif: '',
      contacto_tel: responsavelData?.contacto_tel || '',
      email_responsavel: emailResp,
      morada: responsavelData?.morada || '',
      cod_postal: responsavelData?.cod_postal || '',
      id_subsistemas_saude: responsavelData?.id_subsistemas_saude || '',
      id_parentesco: ''
    });
    setIsModalOpen(true);
  };

  const handleEditModal = (dep) => {
    setSelectedDependentId(dep.id_perfis);
    setFormData({
      nome: dep.nome || '',
      data_nasc: dep.data_nasc ? dep.data_nasc.split('T')[0] : '',
      id_estado_civil: (dep.id_estados_civis ?? dep.id_estado_civil) || '',
      n_utente: dep.n_utente || '',
      id_genero: (dep.id_generos ?? dep.id_genero) || '',
      profissao: dep.profissao || '',
      nif: dep.nif || '',
      contacto_tel: dep.contacto_tel || '',
      email_responsavel: dep.email_responsavel || '',
      morada: dep.morada || '',
      cod_postal: dep.cod_postal || '',
      id_subsistemas_saude: dep.id_subsistemas_saude || '',
      id_parentesco: dep.id_parentesco || ''
    });
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDependentId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!idPerfis) return;

    setLoading(true);
    try {
      // Normalize payload: backend accepts both singular and plural keys
      const payload = { ...formData };
      if (formData.id_genero) payload.id_generos = formData.id_genero;
      if (formData.id_estado_civil) payload.id_estados_civis = formData.id_estado_civil;

      if (selectedDependentId) {
        // Update existing dependent
        await api.put(`/dependentes/dependente/${selectedDependentId}`, payload);
        alert("Dependente atualizado com sucesso!");
      } else {
        // Add new dependent
        await api.post(`/dependentes/${idPerfis}/criar`, payload);
        alert("Dependente adicionado com sucesso!");
      }
      setIsModalOpen(false);
      setSelectedDependentId(null);
      fetchDependentes(idPerfis);
    } catch (error) {
      console.error("Erro ao guardar dependente:", error);
      alert("Erro ao guardar dependente.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (idDep) => {
    if (window.confirm("Tem a certeza que deseja eliminar este dependente?")) {
      try {
        await api.delete(`/dependentes/${idDep}`);
        setDependentes(dependentes.filter(d => d.id_perfis !== idDep));
        setOpenMenuId(null);
      } catch (error) {
        console.error("Erro ao eliminar dependente:", error);
        alert("Erro ao eliminar dependente.");
      }
    }
  };

  const toggleMenu = (id) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const handleNext = () => {
    navigate('/backoffice/pacientes/ver/notas-observacoes', { 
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
    <div className="dep-container">
      <div className="dep-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button className="dep-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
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
                      alert("Dependentes atualizados com sucesso!");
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

      <div className="dep-form-card">
        <div className="dep-card-header">
          <div className="dep-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="dep-tabs-container">
            <div className="dep-tab active">Dependentes</div>
            <div className="dep-passos-info">
              <span>passos 8/9</span>
              <button type="button" className="dep-btn-proximo" onClick={handleNext}>
                Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        </div>

        <div className="dep-content">
          {dependentes.length === 0 ? (
            <div className="dep-empty-state">
              {isEditing && (
                <button className="dep-btn-adicionar" onClick={handleOpenModal}>
                  Adicionar Dependente
                </button>
              )}
              <p>Sem registo de dependentes</p>
            </div>
          ) : (
            <div className="dep-list-container">
              <div className="dep-list-header-custom">
                {isEditing && (
                  <button className="dep-btn-adicionar-custom" onClick={handleOpenModal}>
                    Adicionar Dependente
                  </button>
                )}
              </div>
              <div className="dep-list-rows">
                {dependentes.map(dep => (
                  <div key={dep.id_perfis} className="dep-list-row">
                    <div className="dep-row-left">
                        <div className="dep-row-avatar">
                            {getInitials(dep.nome)}
                        </div>
                        <span className="dep-row-name">{dep.nome}</span>
                    </div>
                    <span className="dep-row-relation">{dep.Parentesco?.designacao || 'Dependente'}</span>
                    <div className="dep-row-actions">
                        {isEditing && (
                          <>
                            <button className="dep-btn-more" onClick={() => toggleMenu(dep.id_perfis)}>
                                <FaEllipsisH />
                            </button>
                            {openMenuId === dep.id_perfis && (
                                <div className="dep-dropdown-menu">
                                    <button onClick={() => handleEditModal(dep)}>Editar dependente</button>
                                    <button onClick={() => handleDelete(dep.id_perfis)}>Eliminar dependente</button>
                                </div>
                            )}
                          </>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Adicionar Dependente */}
      {isModalOpen && (
        <div className="dep-modal-overlay">
          <div className="dep-modal">
            <div className="dep-modal-header">
              <h2 className="dep-modal-title">
                {selectedDependentId ? "Editar Dependente" : "Adicionar Dependente"}
              </h2>
            </div>
            
            <form className="dep-modal-form" onSubmit={handleSave}>
              {/* Linha 1 */}
              <div className="dep-form-group">
                <label>Nome Completo</label>
                <input 
                  type="text" 
                  name="nome" 
                  value={formData.nome} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                  required
                />
              </div>
              <div className="dep-form-group">
                <label>Data de Nascimento</label>
                <input 
                  type="date" 
                  name="data_nasc" 
                  value={formData.data_nasc} 
                  onChange={handleChange} 
                  required
                />
              </div>
              <div className="dep-form-group">
                <label>Estado Civil</label>
                <select name="id_estados_civis" value={formData.id_estados_civis} onChange={handleChange}>
                  <option value="">Selecione...</option>
                  {estadosCivis.map(ec => (
                    <option key={ec.id_estados_civis} value={ec.id_estados_civis}>{ec.designacao}</option>
                  ))}
                </select>
              </div>

              {/* Linha 2 */}
              <div className="dep-form-group">
                <label>Nº Utente</label>
                <input 
                  type="text" 
                  name="n_utente" 
                  value={formData.n_utente} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                />
              </div>
              <div className="dep-form-group">
                <label>Género</label>
                <select name="id_generos" value={formData.id_generos} onChange={handleChange}>
                  <option value="">Selecione...</option>
                  {generos.map(g => (
                    <option key={g.id_generos} value={g.id_generos}>{g.designacao}</option>
                  ))}
                </select>
              </div>
              <div className="dep-form-group">
                <label>Profissão</label>
                <input 
                  type="text" 
                  name="profissao" 
                  value={formData.profissao} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                />
              </div>

              {/* Linha 3 */}
              <div className="dep-form-group">
                <label>NIF</label>
                <input 
                  type="text" 
                  name="nif" 
                  value={formData.nif} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                />
              </div>
              <div className="dep-form-group">
                <label>
                  Telefone
                  {responsavelData?.contacto_tel && (
                    <span className="dep-initials-badge" title={`Dados de ${nomePaciente}`}>
                      {getInitials(nomePaciente)}
                    </span>
                  )}
                </label>
                <input 
                  type="text" 
                  name="contacto_tel" 
                  value={formData.contacto_tel} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                  disabled={!selectedDependentId} // Disable for new dependents
                />
              </div>
              <div className="dep-form-group">
                <label>
                  Email
                  {(responsavelData?.Utilizador?.email || responsavelData?.Utilizadores?.email) && (
                    <span className="dep-initials-badge" title={`Dados de ${nomePaciente}`}>
                      {getInitials(nomePaciente)}
                    </span>
                  )}
                </label>
                <input 
                  type="email" 
                  name="email_responsavel" 
                  value={formData.email_responsavel} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                  disabled={!selectedDependentId} // Disable for new dependents
                />
              </div>

              {/* Linha 4 */}
              <div className="dep-form-group">
                <label>
                  Endereço
                  {responsavelData?.morada && (
                    <span className="dep-initials-badge" title={`Dados de ${nomePaciente}`}>
                      {getInitials(nomePaciente)}
                    </span>
                  )}
                </label>
                <input 
                  type="text" 
                  name="morada" 
                  value={formData.morada} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                  disabled={!selectedDependentId} // Disable for new dependents
                />
              </div>
              <div className="dep-form-group">
                <label>
                  Código Postal
                  {responsavelData?.cod_postal && (
                    <span className="dep-initials-badge" title={`Dados de ${nomePaciente}`}>
                      {getInitials(nomePaciente)}
                    </span>
                  )}
                </label>
                <input 
                  type="text" 
                  name="cod_postal" 
                  value={formData.cod_postal} 
                  onChange={handleChange} 
                  placeholder="Escreva algo aqui..." 
                  disabled={!selectedDependentId} // Disable for new dependents
                />
              </div>
              <div className="dep-form-group">
                <label>
                  Subsistemas de Saúde
                  {responsavelData?.id_subsistemas_saude && (
                    <span className="dep-initials-badge" title={`Dados de ${nomePaciente}`}>
                      {getInitials(nomePaciente)}
                    </span>
                  )}
                </label>
                <select name="id_subsistemas_saude" value={formData.id_subsistemas_saude} onChange={handleChange} disabled={!selectedDependentId}> // Disable for new dependents
                  <option value="">Selecione...</option>
                  {subsistemas.map(s => (
                    <option key={s.id_subsistemas_saude} value={s.id_subsistemas_saude}>{s.designacao}</option>
                  ))}
                </select>
              </div>

              {/* Linha 5 */}
              <div className="dep-form-group full-width">
                <label>Relação Parentesco</label>
                <select name="id_parentesco" value={formData.id_parentesco} onChange={handleChange} required>
                  <option value="">Selecione...</option>
                  {parentescos.map(p => (
                    <option key={p.id_parentesco} value={p.id_parentesco}>{p.designacao}</option>
                  ))}
                </select>
              </div>

              <div className="dep-modal-footer">
                <button type="button" className="dep-btn-cancelar" onClick={handleCloseModal}>Cancelar</button>
                <button type="submit" className="dep-btn-guardar" disabled={loading}>
                  {loading ? "A guardar..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerDependentes;