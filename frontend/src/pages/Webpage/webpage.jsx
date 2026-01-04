import "../../styles/webpage.css";
import { Link } from "react-router-dom";

export default function Webpage() {
    return (
        <>
            {/* NAVBAR */}
            <header className="navbar">
                <div className="nav-left">
                    <a href="#app">A nossa app</a>
                    <a href="#sobre">Sobre nós</a>
                    <a href="#equipa">A nossa equipa</a>
                </div>

                <Link
                    to="/login"
                    className="nav-right"
          
                >
                    Iniciar Sessão
                </Link>
            </header>

            {/* HERO */}
            <section className="hero">
                <div className="hero-overlay"></div>

                <div className="hero-content">
                    <div className="hero-text">
                        <h1>
                            Sorrisos cuidados,<br />
                            confiança renovada
                        </h1>
                        <p>
                            Na Clinimolelos unimos tecnologia, experiência e empatia para
                            oferecer tratamentos dentários de excelência e resultados
                            duradouros.
                        </p>
                    </div>

                    <div className="hero-logo">
                        <img className="logobanner" src="../src/assets/webpage/LogoCliniMolelosBranco.png" alt="Clinimolelos" />
                    </div>
                </div>
            </section>

            {/* APP */}
            <section id="app">
                <div className="app-section">
                    <div className="app-text">
                        <h2>A NOSSA APP</h2>
                        <p>
                            O seu sorriso é a nossa prioridade. Através da nossa app, pode
                            agendar consultas, tirar dúvidas e acompanhar o seu tratamento de
                            forma simples e cómoda, onde quer que esteja.
                        </p>
                    </div>

                    <img
                        src="../src/assets/webpage/telemovelqrcode.png"
                        className="app-phone"
                        alt="App"
                    />
                </div>
            </section>

            {/* SOBRE NÓS */}
            <section id="sobre">
                <div className="sobre-nos-intro">
                    <h2>── &nbsp;SOBRE NÓS&nbsp; ──</h2>

                    <p>
                        A nossa missão é oferecer um cuidado dentário completo, com foco na
                        prevenção, diagnóstico preciso e tratamentos eficazes. Desde a
                        primeira consulta, os nossos pacientes são recebidos com carinho e
                        atenção, criando um ambiente onde a confiança e o conforto são
                        prioritários. Valorizamos a relação próxima com cada um dos nossos
                        utentes, ouvindo as suas necessidades e oferecendo soluções
                        adaptadas às suas realidades.
                    </p>
                </div>
            </section>

            {/* MAPA */}
            <div className="sobre-mapa-wrapper">
                <div className="sobre-mapa-container">
                    <div className="sobre-imagem">
                        <div className="sobre-overlay">
                            <p>
                                Situada no coração de uma cidade acolhedora e tranquila, a
                                Clinimolelos é uma clínica dentária que se distingue pelo seu
                                compromisso em proporcionar um atendimento personalizado e de
                                qualidade superior.
                            </p>

                            <div className="endereco">
                                3460-009 Tondela<br />
                                Av. Dr. Adriano Figueiredo 158
                            </div>
                        </div>
                    </div>

                    <div className="sobre-mapa">
                        <iframe
                            title="Mapa Clinimolelos"
                            src="https://www.google.com/maps?q=R%20Doutor%20Adriano%20Figueiredo%20158%2C%203460-009%20Molelos%2C%20Tondela&output=embed"
                            loading="lazy"
                        ></iframe>
                    </div>
                </div>
            </div>

            {/* EQUIPA */}
            <section id="equipa">
                <div className="sobre-nos-intro">
                    <h2>── &nbsp;A NOSSA EQUIPA&nbsp; ──</h2>

                    <p>
                        Com uma equipa altamente qualificada e experiente, a Clinimolelos é
                        referência na promoção da saúde oral, sempre com o objetivo de
                        melhorar a qualidade de vida dos nossos pacientes. Investimos
                        constantemente em tecnologia de ponta para garantir tratamentos de
                        última geração e resultados duradouros.
                    </p>
                </div>
            </section>

            <section className="equipa-cards">
                {/* CARD 1 */}
                <div className="equipa-card right">
                    <div className="equipa-img">
                        <img src="../src/assets/webpage/silviacoimbra.png" alt="Dra. Sílvia Coimbra" />
                    </div>

                    <div className="equipa-divider"></div>

                    <div className="equipa-texto">
                        <ul>
                            <li>
                                <strong>Dra. Sílvia Coimbra</strong> – Diretora Clínica
                            </li>
                            <li>OMD nº 5170</li>
                            <li>
                                Dedica-se às áreas de Medicina Dentária Generalista, Ortodontia e
                                Ortopedia Funcional dos Maxilares
                            </li>
                        </ul>
                    </div>
                </div>

                {/* CARD 2 */}
                <div className="equipa-card left">
                    <div className="equipa-texto-left">
                        <ul>
                            <li>Dra. Melissa Sousa Pinto</li>
                            <li>OMD nº 11756</li>
                            <li>
                                Dedica-se às áreas de Medicina Dentária Generalista,
                                Odontopediatria e Harmonização Orofacial
                            </li>
                        </ul>
                    </div>

                    <div className="equipa-divider"></div>

                    <div className="equipa-img">
                        <img
                            src="../src/assets/webpage/melissasousapinto.png"
                            alt="Dra. Melissa Sousa Pinto"
                        />
                    </div>
                </div>

                {/* CARD 3 */}
                <div className="equipa-card right">
                    <div className="equipa-img">
                        <img src="../src/assets/webpage/diogocalcada.png" alt="Dr. Diogo Calçada" />
                    </div>

                    <div className="equipa-divider"></div>

                    <div className="equipa-texto">
                        <ul>
                            <li>Dr. Diogo Calçada</li>
                            <li>OMD nº 8585</li>
                            <li>
                                Dedica-se às áreas de Implantologia, Cirurgia e Reabilitação Oral
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer">
                <div className="footer-top">
                    <div className="footer-logo">
                        <img
                            src="../src/assets/webpage/LogoCliniMolelosBranco.png"
                            alt="Clinimolelos"
                        />
                    </div>

                    <div className="footer-info">
                        <h4>Contactos</h4>
                        <p>Tondela, Av. Dr. Adriano Figueiredo 158</p>
                        <p>+351 232 823 220</p>
                        <p>Seg - Sáb &nbsp; 09:00h - 20:00h</p>
                    </div>

                    <div className="footer-app">
                        <h4>App Mobile</h4>
                        <p>Descarregar app Clinimolelos</p>

                        <div className="app-buttons">
                            <img src="../src/assets/webpage/googleplay.png" alt="Google Play" />
                            <img src="../src/assets/webpage/appstore.png" alt="App Store" />
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    © 2026 Clinimolelos. Todos os direitos reservados.
                </div>
            </footer>
        </>
    );
}
