import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaTrash, FaUserPlus, FaTimes, FaEllipsisH } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/dependentes.css';

const Dependentes = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [idPerfis, setIdPerfis] = useState(null);
  const [nomePaciente, setNomePaciente] = useState("");
  const [dependentes, setDependentes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Dropdown data
  const [generos, setGeneros] = useState([]);
  const [estadosCivis, setEstadosCivis] = useState([]);
  const [subsistemas, setSubsistemas] = useState([]);
  const [parentescos, setParentescos] = useState([]);
  const [responsavelData, setResponsavelData] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    data_nasc: '',
    id_estados_civis: '',
    n_utente: '',
    id_generos: '',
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
    } else {
      console.warn("Nenhum ID de perfil fornecido em Dependentes.");
    }
  }, [location.state]);

  // Quando os dados do responsável chegam, se o modal estiver aberto atualiza o form
  useEffect(() => {
    if (!isModalOpen || !responsavelData) return;

    const emailResp = responsavelData?.Utilizador?.email || responsavelData?.Utilizadores?.email || '';

    setFormData(prev => ({
      ...prev,
      contacto_tel: responsavelData?.contacto_tel || prev.contacto_tel,
      email_responsavel: emailResp || prev.email_responsavel,
      morada: responsavelData?.morada || prev.morada,
      cod_postal: responsavelData?.cod_postal || prev.cod_postal,
      id_subsistemas_saude: responsavelData?.id_subsistemas_saude || prev.id_subsistemas_saude
    }));
  }, [responsavelData, isModalOpen]);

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

  const fetchResponsavelData = async (id) => {
    try {
      const response = await api.get(`/pacientes/${id}`);
      if (response.data && response.data.paciente) {
        setResponsavelData(response.data.paciente);
      }
    } catch (error) {
      console.error("Erro ao buscar dados do responsável:", error);
    }
  };

  const handleOpenModal = () => {
    // Tenta obter o email de Utilizador (singular) ou Utilizadores (plural)
    const emailResp = responsavelData?.Utilizador?.email || responsavelData?.Utilizadores?.email || '';

    setFormData({
      nome: '',
      data_nasc: '',
      id_estados_civis: '',
      n_utente: '',
      id_generos: '',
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

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!idPerfis) return;

    // Preparar dados para envio (converter strings vazias em null)
    const payload = {
      ...formData,
      id_estados_civis: formData.id_estados_civis || null,
      n_utente: formData.n_utente || null,
      id_generos: formData.id_generos || null,
      id_subsistemas_saude: formData.id_subsistemas_saude || null,
      id_parentesco: formData.id_parentesco || null,
      data_nasc: formData.data_nasc || null
    };

    try {
      await api.post(`/dependentes/${idPerfis}/criar`, payload);
      setSuccessMessage("Dependente adicionado com sucesso!");
      setErrorMessage("");
      fetchDependentes(idPerfis);
      handleCloseModal();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Erro ao criar dependente:", error);
      setErrorMessage("Erro ao criar dependente. Verifique os dados.");
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const handleDelete = async (idDependente) => {
    if (!window.confirm("Tem a certeza que deseja remover este dependente?")) return;
    try {
      await api.delete(`/dependentes/${idDependente}`); 
      setSuccessMessage("Dependente removido com sucesso!");
      setErrorMessage("");
      fetchDependentes(idPerfis);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Erro ao remover dependente:", error);
      setErrorMessage("Erro ao remover dependente.");
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const toggleMenu = (id) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const handleNext = () => {
    navigate('/backoffice/pacientes/criar/notas-observacoes', { 
      state: { 
        id_perfis: idPerfis,
        nome: nomePaciente 
      } 
    });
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
    <div className="dep-container">
      {/* Banner Superior */}
      <div className="dep-banner">
        <button className="dep-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="dep-form-card">
        {/* Header do Card */}
        <div className="dep-card-header">
          <div className="dep-avatar-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', color: '#4b4b4b', fontWeight: 'bold' }}>
             {getInitials(nomePaciente)}
          </div>
          <div className="dep-tabs-container">
            <div className="dep-tab">Dependentes</div>
            <div className="dep-passos-info">
              <span>passos 8/9</span>
              <div className="dep-buttons-group">
                <button type="button" className="dep-btn-proximo" onClick={handleNext}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="dep-content">
          {successMessage && <div className="dep-message-success">{successMessage}</div>}
          {errorMessage && <div className="dep-message-error">{errorMessage}</div>}
          {dependentes.length === 0 ? (
            <div className="dep-empty-state">
              <button className="dep-btn-adicionar" onClick={handleOpenModal}>
                Adicionar Dependente
              </button>
              <p>Sem registo de dependentes</p>
            </div>
          ) : (
            <div className="dep-list-container">
              <div className="dep-list-header-custom">
                <h3>Dependentes</h3>
                <button className="dep-btn-adicionar-custom" onClick={handleOpenModal}>
                  Adicionar Dependente
                </button>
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
                        <button className="dep-btn-more" onClick={() => toggleMenu(dep.id_perfis)}>
                            <FaEllipsisH />
                        </button>
                        {openMenuId === dep.id_perfis && (
                            <div className="dep-dropdown-menu">
                                <button onClick={() => navigate(`/dependente/${dep.id_perfis}`)}>Ver Perfil</button>
                                <button onClick={() => handleDelete(dep.id_perfis)}>Eliminar dependente</button>
                            </div>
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
              <h2 className="dep-modal-title">Adicionar Dependente</h2>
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
                  maxLength="9"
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
                  maxLength="9"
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
                  disabled={!!responsavelData?.contacto_tel}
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
                  disabled={!!(responsavelData?.Utilizador?.email || responsavelData?.Utilizadores?.email)}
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
                  disabled={!!responsavelData?.morada}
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
                  disabled={!!responsavelData?.cod_postal}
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
                <select name="id_subsistemas_saude" value={formData.id_subsistemas_saude} onChange={handleChange} disabled={!!responsavelData?.id_subsistemas_saude}>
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
                <button type="submit" className="dep-btn-guardar">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dependentes;
