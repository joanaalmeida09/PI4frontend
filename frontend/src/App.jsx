import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import BackofficeLayout from "./components_bars/layout_gestor";
import PacienteLayout from "./components_bars/layout_paciente";

// Páginas de Login
import Login from "./pages/Login/Login";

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
      <Route path="/" element={<Navigate to="/login" />} />

      {/* Rota para Login */}
      <Route path="/login" element={<Login />} />

      {/* Rotas de Backoffice com o seu próprio layout */}
      <Route element={<BackofficeLayout />}>
        <Route path="/Backoffice/criar-medico" element={<CriarMedico />} />
        <Route path="/Backoffice/pacientes" element={<Pacientes />} />
        <Route path="/Backoffice/pacientes/criar" element={<CriarPaciente />} />
        <Route
          path="/Backoffice/pacientes/criar/historico-dentario"
          element={<HistoricoDentario />}
        />
        <Route path="/backoffice/agenda" element={<AgendaMedico />} />
         <Route path="/Backoffice/Consentimentos" element={<Consentimentos />} />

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
        {/* Adicionar outras rotas de paciente aqui */}
      </Route>

      {/* Rota para páginas não encontradas */}
      <Route
        path="*"
        element={
          <div>
            <h1>404 - Página Não Encontrada</h1>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
