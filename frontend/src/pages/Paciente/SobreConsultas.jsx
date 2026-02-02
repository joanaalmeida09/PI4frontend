import "../../styles/sobreConsultas.css";

export default function SobreConsultas() {
  return (
    <div className="page-gradiante">
      <div className="sobre-page">
        <div className="card">
          <h1>Sobre Consultas</h1>
          <div className="sobre-content">
            <div className="info">
              <p>
                <strong>Contacto telefónico</strong>
                232 823 220
              </p>

              <p>
                <strong>Correio eletrónico</strong>
                clinimolelos@gmail.com
              </p>

              <p>
                <strong>Horário de funcionamento</strong>
                Segunda a sábado <br />
                09:30 - 19:00
              </p>

              <p>
                <strong>Localização</strong>
                3460-009 Tondela <br />
                Av. Dr. Adriano Figueiredo 158
              </p>
            </div>

            <div className="map">
              <iframe
                title="Mapa Clinimolelos"
                src="https://www.google.com/maps?q=Av.%20Dr.%20Adriano%20Figueiredo%20158,%20Tondela&output=embed"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
