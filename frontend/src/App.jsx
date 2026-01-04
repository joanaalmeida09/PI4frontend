import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import BackofficeLayout from "./components_bars/layout_gestor";
import PacienteLayout from "./components_bars/layout_paciente";

// Webpage
import Webpage from "./pages/Webpage/webpage";

// Páginas de Login
import Login from "./pages/Login/Login";
import RecuperarPasse from "./pages/Login/RecuperarPasse";

// Página não encontrada
import Notificacoes from "./pages/Notificações/Notificacoes";

// Página não encontrada
import NotFound from "./pages/Login/NotFound";

// Páginas de Backoffice
import CriarMedico from "./pages/Backoffice/CriarMedico";
import Pacientes from "./pages/Backoffice/Pacientes";
import CriarPaciente from "./pages/Backoffice/CriarPaciente";
import HistoricoDentario from "./pages/Backoffice/HistoricoDentario";
import AgendaMedico from "./pages/Backoffice/Agenda/AgendaMedico";
import PlanoDeTratamento from "./pages/Backoffice/PlanoDeTratamento";
import HistoricoMedico from "./pages/Backoffice/HistoricoMedico";
import ExamesClinicos from "./pages/Backoffice/ExamesClinicos";
import HabitosEstiloVida from "./pages/Backoffice/HabitosEstiloVida";
import HistoricoDeclaracoes from "./pages/Backoffice/HistoricoDeclaracoes";
import Dependentes from "./pages/Backoffice/Dependentes";
import NotasObservacoes from "./pages/Backoffice/NotasObservacoes";
import Consentimentos from "./pages/Backoffice/Consentimentos";

// Páginas de Paciente
import AlterarPassword from "./pages/Paciente/AlterarPassword";
import SobreConsultas from "./pages/Paciente/SobreConsultas";
import TermosCondicoesPaciente from "./pages/Paciente/TermosCondicoes";

function App() {
  return (
    <Routes>
      {/* Rota inicial */}
      <Route path="/" element={<Webpage />} />

      {/* Rota para Login */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<RecuperarPasse />} />

      {/* Rotas de Backoffice com o seu próprio layout */}
      <Route element={<BackofficeLayout />}>
        <Route path="/Backoffice/criar-medico" element={<CriarMedico />} />
        <Route path="/Backoffice/pacientes" element={<Pacientes />} />
        <Route path="/Backoffice/pacientes/criar" element={<CriarPaciente />} />
        <Route
          path="/Backoffice/pacientes/criar/historico-dentario"
          element={<HistoricoDentario />}
        />
        <Route path="/Backoffice/agenda" element={<AgendaMedico />} />
         <Route path="/Backoffice/Consentimentos" element={<Consentimentos />} />
          <Route path="/backoffice/notificacoes" element={<Notificacoes />} />

        {/* Adicionar outras rotas de backoffice aqui, por exemplo: */}
        {/* <Route path="/backoffice/agenda" element={<Agenda />} /> */}
        <Route
          path="/Backoffice/pacientes/criar/plano-tratamento"
          element={<PlanoDeTratamento />}
        />
        <Route
          path="/Backoffice/pacientes/criar/historico-medico"
          element={<HistoricoMedico />}
        />
        <Route
          path="/Backoffice/pacientes/criar/exames-clinicos"
          element={<ExamesClinicos />}
        />
        <Route
          path="/Backoffice/pacientes/criar/habitos"
          element={<HabitosEstiloVida />}
        />
        <Route
          path="/Backoffice/pacientes/criar/historico-declaracoes"
          element={<HistoricoDeclaracoes />}
        />
        <Route
          path="/Backoffice/pacientes/criar/dependentes"
          element={<Dependentes />}
        />
        <Route
          path="/Backoffice/pacientes/criar/notas-observacoes"
          element={<NotasObservacoes />}
        />
                        <Route path="/Backoffice/notificacoes" element={<Notificacoes />} />

        {/* Adicionar outras rotas de Backoffice aqui, por exemplo: */}
        {/* <Route path="/Backoffice/agenda" element={<Agenda />} /> */}
      </Route>

      {/* Rotas de Paciente com o seu próprio layout */}
      <Route element={<PacienteLayout />}>
        <Route
          path="/paciente/alterar-password"
          element={<AlterarPassword />}
        />
        <Route path="/paciente/consultas" element={<SobreConsultas />} />
        <Route path="/paciente/termos" element={<TermosCondicoesPaciente />} />
                <Route path="/paciente/notificacoes" element={<Notificacoes />} />

        {/* Adicionar outras rotas de paciente aqui */}
      </Route>

<Route path="/notificacoes" element={<Notificacoes />} />

        {/* Página não encontrada - erro 404*/}

<Route path="*" element={<NotFound />} />

    </Routes>
  );
}

export default App;
