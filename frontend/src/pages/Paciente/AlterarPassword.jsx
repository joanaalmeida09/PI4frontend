import "../../styles/alterarPassword.css";

export default function AlterarPassword() {
  return (
    <div className="password-page">
      <div className="password-card">

        {/* HEADER */}
        <div className="password-header">
          <h1>Alterar Palavra-passe</h1>

          <button type="submit" className="btn-guardar">
            Guardar
          </button>
        </div>

        <form className="password-form">
          <div className="form-group">
            <label>
              Palavra-passe atual <span className="required">*</span>
            </label>
            <input
              type="password"
              placeholder="Introduza a palavra-passe atual"
            />
          </div>

          <div className="form-group">
            <label>
              Nova palavra-passe <span className="required">*</span>
            </label>
            <input
              type="password"
              placeholder="Introduza a nova palavra-passe"
            />
            <small className="helper-text">
              A palavra-passe deve conter pelo menos 8 caracteres.
            </small>
          </div>

          <div className="form-group">
            <label>
              Confirmação da palavra-passe <span className="required">*</span>
            </label>
            <input
              type="password"
              placeholder="Confirme a nova palavra-passe"
            />
          </div>

          {/* INFO */}
          <div className="form-info">
            <span className="info-icon">i</span>
            <span>
              Os elementos que contenham <strong>*</strong> são de carácter
              obrigatório.
            </span>
          </div>
        </form>

      </div>
    </div>
  );
}
