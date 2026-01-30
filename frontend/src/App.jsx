import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { api } from "./services/api";

// Componentes de proteção de rotas
import { ProtectedBackofficeRoute, ProtectedPacienteRoute } from "./components/ProtectedRoute";

// Layouts
import BackofficeLayout from "./components_bars/layout_gestor";
import PacienteLayout from "./components_bars/layout_paciente";

// Webpage
import Webpage from "./pages/Webpage/webpage";

// Páginas de Login
import Login from "./pages/Login/Login";
import RecuperarPasse from "./pages/Login/RecuperarPasse";
import Unauthorized from "./pages/Login/Unauthorized";

// Página não encontrada
import Notificacoes from "./pages/Notificações/Notificacoes";

// Página não encontrada
import NotFound from "./pages/Login/NotFound";

// Páginas de Backoffice
import CriarMedico from "./pages/Backoffice/CriarMedico";
import Pacientes from "./pages/Backoffice/Pacientes";
import CriarPaciente from "./pages/Backoffice/CriarPaciente";
import VerPaciente from "./pages/Backoffice/VerPaciente";
import VerHistoricoDentario from "./pages/Backoffice/VerHistoricoDentario";
import VerHistoricoMedico from "./pages/Backoffice/VerHistoricoMedico";
import VerExamesClinicos from "./pages/Backoffice/VerExamesClinicos";
import VerHabitosEstiloVida from "./pages/Backoffice/VerHabitosEstiloVida";
import VerHistoricoDeclaracoes from "./pages/Backoffice/VerHistoricoDeclaracoes";import VerDependentes from './pages/Backoffice/VerDependentes';
import VerNotasObservacoes from './pages/Backoffice/VerNotasObservacoes';import HistoricoDentario from "./pages/Backoffice/HistoricoDentario";
import AgendaMedico from "./pages/Backoffice/Agenda/AgendaMedico";
import VerPlanoDeTratamento from "./pages/Backoffice/VerPlanoDeTratamento";
import PlanoDeTratamento from "./pages/Backoffice/PlanoDeTratamento";
import HistoricoMedico from "./pages/Backoffice/HistoricoMedico";
import ExamesClinicos from "./pages/Backoffice/ExamesClinicos";
import HabitosEstiloVida from "./pages/Backoffice/HabitosEstiloVida";
import HistoricoDeclaracoes from "./pages/Backoffice/HistoricoDeclaracoes";
import Dependentes from "./pages/Backoffice/Dependentes";
import NotasObservacoes from "./pages/Backoffice/NotasObservacoes";
import Consentimentos from "./pages/Backoffice/Consentimentos";

// Páginas de Paciente
import Perfil from "./pages/Paciente/Perfil";
import Agenda from "./pages/Paciente/Agenda";
import Declaracoes from "./pages/Paciente/Declaracoes";
import AlterarPasswordPaciente from "./pages/Paciente/AlterarPassword";
import AlterarPasswordGestor from "./pages/Backoffice/AlterarPassword";
import SobreConsultas from "./pages/Paciente/SobreConsultas";
import TermosCondicoesPaciente from "./pages/Paciente/TermosCondicoes";

function App() {
  useEffect(() => {
    // Warm-up do backend (Render cold start)
    api.get("/").catch(() => {});
  }, []);

  return (
    <Routes>
      {/* Rota inicial */}
      <Route path="/" element={<Webpage />} />

      {/* Rota para Login */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<RecuperarPasse />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Rotas de Backoffice com o seu próprio layout */}
      <Route element={<ProtectedBackofficeRoute><BackofficeLayout /></ProtectedBackofficeRoute>}>
        <Route path="/Backoffice/criar-medico" element={<CriarMedico />} />
        <Route path="/Backoffice/pacientes" element={<Pacientes />} />
        <Route path="/Backoffice/pacientes/criar" element={<CriarPaciente />} />
        <Route path="/Backoffice/pacientes/ver" element={<VerPaciente />} />
        <Route
          path="/Backoffice/pacientes/ver/historico-dentario"
          element={<VerHistoricoDentario />}
        />
        <Route
          path="/Backoffice/pacientes/ver/plano-tratamento"
          element={<VerPlanoDeTratamento />}
        />
        <Route
          path="/Backoffice/pacientes/ver/historico-medico"
          element={<VerHistoricoMedico />}
        />
        <Route
          path="/Backoffice/pacientes/ver/exames-clinicos"
          element={<VerExamesClinicos />}
        />
        <Route
          path="/Backoffice/pacientes/ver/habitos"
          element={<VerHabitosEstiloVida />}
        />
        <Route
          path="/Backoffice/pacientes/ver/historico-declaracoes"
          element={<VerHistoricoDeclaracoes />}
        />
        <Route
          path="/Backoffice/pacientes/ver/dependentes"
          element={<VerDependentes />}
        />
        <Route
          path="/Backoffice/pacientes/ver/notas-observacoes"
          element={<VerNotasObservacoes />}
        />
        <Route
          path="/Backoffice/pacientes/criar/historico-dentario"
          element={<HistoricoDentario />}
        />
        <Route path="/Backoffice/agenda" element={<AgendaMedico />} />
         <Route path="/Backoffice/Consentimentos" element={<Consentimentos />} />
          <Route path="/backoffice/notificacoes" element={<Notificacoes />} />
          <Route path="/backoffice/alterar-password" element={<AlterarPasswordGestor />} />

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
      <Route element={<ProtectedPacienteRoute><PacienteLayout /></ProtectedPacienteRoute>}>
        <Route path="/paciente/agenda" element={<Agenda />} />
        <Route path="/paciente/declaracoes" element={<Declaracoes />} />
        <Route
          path="/paciente/alterar-password"
          element={<AlterarPasswordPaciente />}
        />
        <Route path="/paciente/consultas" element={<SobreConsultas />} />
         <Route path="/paciente/perfil" element={<Perfil />} />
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
