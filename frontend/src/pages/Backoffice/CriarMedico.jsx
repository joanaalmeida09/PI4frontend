import "../../styles/criarMedico.css";

export default function CriarMedico() {
  return (
    <div className="medico-page">
      <div className="medico-card">
        <h1>Criar Médico</h1>

        <form className="medico-form">
          {/* LINHA 1 */}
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

          {/* LINHA 2 */}
          <div className="form-row">
            <div className="form-group">
              <label>Alcunha</label>
              <input type="text" placeholder="Ex: Dr. João" />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="exemplo@email.com" />
            </div>
          </div>

          {/* BOTÕES */}
          <div className="form-actions">
            <button type="submit" className="btn-guardar">
              Guardar Médico
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
