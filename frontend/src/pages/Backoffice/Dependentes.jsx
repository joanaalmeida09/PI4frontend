import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import '../../styles/dependentes.css';

const Dependentes = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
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
          <div className="dep-avatar-placeholder"></div>
          <div className="dep-tabs-container">
            <div className="dep-tab">Dependentes</div>
            <div className="dep-passos-info">
              <span>passos 8/9</span>
              <div className="dep-buttons-group">
                <button type="button" className="dep-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar/historico-declaracoes')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="dep-btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/notas-observacoes')}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo (Empty State) */}
        <div className="dep-content">
          <div className="dep-empty-state">
            <button className="dep-btn-adicionar" onClick={handleOpenModal}>
              Adicionar Dependente
            </button>
            <p>Sem registo de dependentes</p>
          </div>
        </div>
      </div>

      {/* Modal Adicionar Dependente */}
      {isModalOpen && (
        <div className="dep-modal-overlay">
          <div className="dep-modal">
            <div className="dep-modal-header">
              <h2 className="dep-modal-title">Adicionar Dependente</h2>
            </div>
            
            <form className="dep-modal-form">
              {/* Linha 1 */}
              <div className="dep-form-group">
                <label>Nome Completo</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>
              <div className="dep-form-group">
                <label>Data de Nascimento</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>
              <div className="dep-form-group">
                <label>Estado Civil</label>
                <select>
                  <option value="">Escreva algo aqui...</option>
                  <option value="solteiro">Solteiro(a)</option>
                  <option value="casado">Casado(a)</option>
                  <option value="divorciado">Divorciado(a)</option>
                  <option value="viuvo">Viúvo(a)</option>
                </select>
              </div>

              {/* Linha 2 */}
              <div className="dep-form-group">
                <label>Nº Utente</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>
              <div className="dep-form-group">
                <label>Género</label>
                <select>
                  <option value="">Escolha uma das opções</option>
                  <option value="masculino">Masculino</option>
                  <option value="feminino">Feminino</option>
                  <option value="outro">Outro</option>
                </select>
              </div>
              <div className="dep-form-group">
                <label>Profissão</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>

              {/* Linha 3 */}
              <div className="dep-form-group">
                <label>NIF</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>
              <div className="dep-form-group">
                <label>Telefone</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>
              <div className="dep-form-group">
                <label>Email</label>
                <input type="email" placeholder="Escreva algo aqui..." />
              </div>

              {/* Linha 4 */}
              <div className="dep-form-group">
                <label>Endereço</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>
              <div className="dep-form-group">
                <label>Código Postal</label>
                <input type="text" placeholder="Escreva algo aqui..." />
              </div>
              <div className="dep-form-group">
                <label>Subsistemas de Saúde</label>
                <select>
                  <option value="">Escolha uma das opções</option>
                  <option value="adse">ADSE</option>
                  <option value="sams">SAMS</option>
                  <option value="admg">ADMG</option>
                </select>
              </div>

              {/* Linha 5 */}
              <div className="dep-form-group full-width">
                <label>Relação Parentesco</label>
                <select>
                  <option value="">Escreva algo aqui...</option>
                  <option value="pai">Pai</option>
                  <option value="mae">Mãe</option>
                  <option value="filho">Filho(a)</option>
                  <option value="conjuge">Cônjuge</option>
                </select>
              </div>
            </form>

            <div className="dep-modal-footer">
              <button className="dep-btn-cancelar" onClick={handleCloseModal}>Cancelar</button>
              <button className="dep-btn-guardar" onClick={handleCloseModal}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dependentes;
