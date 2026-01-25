
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaInfoCircle, FaChevronDown } from 'react-icons/fa';
import { api } from '../../services/api';
import '../../styles/criarPaciente.css';

const CriarPaciente = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [idPerfis, setIdPerfis] = useState(null);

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
        // Ajuste: A API de géneros retorna { generos: [...] }, as outras retornam [...]
        setGeneros(genRes.data.generos || genRes.data);
        setEstadosCivis(estRes.data);
        setSubsistemas(subRes.data);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };
    fetchData();
  }, []);

  // Verificar se estamos a editar um paciente existente (vindo do botão "Anterior")
  useEffect(() => {
    if (location.state && location.state.id_perfis) {
      const id = location.state.id_perfis;
      setIdPerfis(id);
      
      const fetchPaciente = async () => {
        try {
          const response = await api.get(`/pacientes/${id}`);
          const paciente = response.data.paciente || response.data;
          
          // Formatar data para YYYY-MM-DD se necessário
          let dataNasc = paciente.data_nasc;
          if (dataNasc && dataNasc.includes('T')) {
            dataNasc = dataNasc.split('T')[0];
          }

          setFormData({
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
          });
        } catch (error) {
          console.error("Erro ao carregar dados do paciente:", error);
        }
      };
      fetchPaciente();
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Validação para campos numéricos de 9 dígitos (Nº Utente e NIF)
    if (name === 'n_utente' || name === 'nif') {
      // Apenas números e máximo de 9 caracteres
      if (!/^\d*$/.test(value) || value.length > 9) {
        return;
      }
    }

    // Formatação automática do Código Postal (XXXX-XXX)
    if (name === 'cod_postal') {
      let rawValue = value.replace(/\D/g, ''); // Remove tudo o que não é número
      if (rawValue.length > 7) rawValue = rawValue.slice(0, 7); // Limita a 7 dígitos

      let formattedValue = rawValue;
      if (rawValue.length > 4) {
        formattedValue = `${rawValue.slice(0, 4)}-${rawValue.slice(4)}`;
      }
      
      setFormData(prev => ({ ...prev, [name]: formattedValue }));
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNext = async (e) => {
    e.preventDefault();

    // Verificar Token
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Sessão expirada ou inválida. Por favor, faça logout e login novamente.");
      return;
    }

    // Validação simples
    if (!formData.nome || !formData.email || !formData.nif || !formData.n_utente || !formData.data_nasc || !formData.contacto_tel || !formData.morada || !formData.cod_postal) {
      alert("Por favor preencha os campos obrigatórios.");
      return;
    }

    try {
      let idParaAvancar = idPerfis;

      if (idPerfis) {
        // Se já temos ID, estamos a atualizar
        await api.put(`/pacientes/${idPerfis}`, formData);
        // alert("Dados atualizados com sucesso!"); // Opcional
      } else {
        // Se não temos ID, estamos a criar
        const response = await api.post('/pacientes/criar', formData);
        idParaAvancar = response.data?.id_perfis;

        if (!idParaAvancar) {
          // Fallback: Buscar ID do perfil recém-criado se o backend não retornar
          const searchRes = await api.get(`/pacientes/pesquisar?query=${formData.nome}`);
          const pacienteEncontrado = searchRes.data.find(p => p.Utilizador?.email === formData.email);
          idParaAvancar = pacienteEncontrado?.id_perfis;
        }
      }

      if (idParaAvancar) {
        // Guardar dados no localStorage para persistência entre passos
        localStorage.setItem('paciente_wizard_data', JSON.stringify({
          id_perfis: idParaAvancar,
          nome: formData.nome
        }));

        if (!idPerfis) alert("Paciente criado com sucesso!");
        navigate('/backoffice/pacientes/criar/historico-dentario', { 
          state: { 
            id_perfis: idParaAvancar,
            nome: formData.nome 
          } 
        });
      } else {
        alert("Paciente criado, mas houve um erro ao recuperar o ID. Por favor, pesquise o paciente na lista.");
        navigate('/backoffice/pacientes');
      }

    } catch (error) {
      console.error("Erro ao guardar paciente:", error);
      alert("Erro ao guardar paciente: " + (error.response?.data?.message || error.message));
    }
  };

  // Função para obter as iniciais do nome
  const getInitials = (name) => {
    if (!name) return '';
    const names = name.trim().split(' ');
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="criar-paciente-container">
      {/* Banner Superior com Gradiente e Seta de Voltar */}
      <div className="banner-superior">
        <button className="btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card do Formulário */}
      <div className="form-card">
        {/* Header do Card com Avatar e Tabs */}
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

        {/* Formulário */}
        <form className="paciente-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-grid">
            {/* Nome Completo */}
            <div className="form-group">
              <label>Nome Completo <span className="required">*</span></label>
              <input 
                type="text" 
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                maxLength="30"
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* Data de Nascimento */}
            <div className="form-group">
              <label>Data de Nascimento <span className="required">*</span></label>
              <input 
                type="date" 
                name="data_nasc"
                value={formData.data_nasc}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* Estado Civil */}
            <div className="form-group">
              <label>Estado Civil</label>
              <div className="select-wrapper">
                <select 
                  name="id_estados_civis"
                  value={formData.id_estados_civis}
                  onChange={handleChange}
                  className="custom-select"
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

            {/* Nº Utente */}
            <div className="form-group">
              <label>Nº Utente <span className="required">*</span></label>
              <input 
                type="text" 
                name="n_utente"
                value={formData.n_utente}
                onChange={handleChange}
                maxLength="9"
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* Género */}
            <div className="form-group">
              <label>Género</label>
              <div className="select-wrapper">
                <select 
                  name="id_generos"
                  value={formData.id_generos}
                  onChange={handleChange}
                  className="custom-select"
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

            {/* Profissão */}
            <div className="form-group">
              <label>Profissão</label>
              <input 
                type="text" 
                name="profissao"
                value={formData.profissao}
                onChange={handleChange}
                maxLength="15"
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* NIF */}
            <div className="form-group">
              <label>NIF <span className="required">*</span></label>
              <input 
                type="text" 
                name="nif"
                value={formData.nif}
                onChange={handleChange}
                maxLength="9"
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* Telefone */}
            <div className="form-group">
              <label>Telefone <span className="required">*</span></label>
              <input 
                type="text" 
                name="contacto_tel"
                value={formData.contacto_tel}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* Email */}
            <div className="form-group">
              <label>Email <span className="required">*</span></label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* Endereço */}
            <div className="form-group">
              <label>Endereço <span className="required">*</span></label>
              <input 
                type="text" 
                name="morada"
                value={formData.morada}
                onChange={handleChange}
                maxLength="30"
                placeholder="Escreva algo aqui..." 
              />
            </div>

            {/* Código Postal */}
            <div className="form-group">
              <label>Código Postal <span className="required">*</span></label>
              <input 
                type="text" 
                name="cod_postal"
                value={formData.cod_postal}
                onChange={handleChange}
                maxLength="8"
                placeholder="XXXX-XXX" 
              />
            </div>

            {/* Subsistemas de Saúde */}
            <div className="form-group">
              <label>Subsistemas de Saúde <span className="required">*</span></label>
              <div className="select-wrapper">
                <select 
                  name="id_subsistemas_saude"
                  value={formData.id_subsistemas_saude}
                  onChange={handleChange}
                  className="custom-select"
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

          {/* Info Rodapé */}
          <div className="form-footer">
            <FaInfoCircle className="info-icon" />
            <span>Os elementos que contenham * são de carácter obrigatório</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CriarPaciente;
