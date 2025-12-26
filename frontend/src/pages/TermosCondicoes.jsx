import "../styles/termosCondicoes.css";
import "../components_bars/layout";
import Layout from '../components_bars/layout.jsx'

export default function TermosCondicoes() {
  return (

    <Layout>


      <div className="termos-page">
        <div className="termos-card">
          <h1>Termos e Condições</h1>

          <div className="termos-content">
            <p>
              Estes Termos e Condições regulam a utilização dos serviços
              disponibilizados pela Clinimolelos. Ao aceder ou utilizar os
              nossos serviços, o utilizador concorda com os presentes termos.
            </p>

            <h2>1. Prestação de Serviços</h2>
            <p>
              A Clinimolelos presta serviços de saúde nas áreas médicas
              disponíveis, de acordo com a legislação em vigor.
            </p>

            <h2>2. Marcação de Consultas</h2>
            <p>
              As marcações podem ser efetuadas presencialmente, por telefone
              ou por meios digitais disponibilizados.
            </p>

            <h2>3. Responsabilidades do Utilizador</h2>
            <p>
              O utilizador compromete-se a fornecer informações corretas e
              atualizadas, bem como a cumprir os horários das consultas.
            </p>

            <h2>4. Proteção de Dados</h2>
            <p>
              Os dados pessoais são tratados em conformidade com o Regulamento
              Geral sobre a Proteção de Dados (RGPD).
            </p>

            <h2>5. Alterações aos Termos</h2>
            <p>
              A Clinimolelos reserva-se o direito de alterar os presentes termos
              sempre que necessário.
            </p>
          </div>
        </div>
      </div>

    </Layout>

  );


}

