import "../../styles/criarMedico.css";

export default function CriarMedico() {
  return (
    <div className="medico-page">
      <div className="medico-card">
        {/* HEADER DA PÁGINA */}
        <div className="medico-header">
          <h1>Criar Médico</h1>
          <button type="submit" className="btn-guardar">
            Guardar
          </button>
        </div>
        
        <form className="medico-form">
          {/* linha 1 */}
          <div className="form-row">
            <div className="form-group">
              <label>Nome completo</label>
              <input type="text" placeholder="Ex: Dr. João Silva" />
            </div>

            <div className="form-group">
              <label>Nº OMD</label>
              <input type="text" placeholder="Ex: 12345" />
            </div>

            <div className="form-group">
              <label>Especialidade</label>
              <select>
                <option value="">Selecionar</option>
                <option>Cardiologia</option>
                <option>Dermatologia</option>
                <option>Pediatria</option>
                <option>Medicina Geral</option>
              </select>
            </div>
          </div>

          {/* linha 2 */}
          <div className="form-row">
            <div className="form-group">
              <label>Alcunha</label>
              <input type="text" placeholder="Ex: Dr. João" />
              <small className="helper-text">
                *Nome abreviado para identificar o médico na agenda.
              </small>
            </div>

            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="exemplo@email.com" />
            </div>
          </div>
        </form>
        <div className="form-info">
          <span className="info-icon">i</span>
          <span>
            Os elementos que contenham <strong>*</strong> são de carácter
            obrigatório
          </span>
        </div>
      </div>
    </div>
  );
}
