import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import BackofficeLayout from "./components_bars/layout_gestor";
import PacienteLayout from "./components_bars/layout_paciente";

// Páginas de Login
import Login from "./pages/Login/Login";

// Páginas de Backoffice
import CriarMedico from "./pages/backoffice/CriarMedico";
import Pacientes from "./pages/backoffice/Pacientes";
import CriarPaciente from "./pages/backoffice/CriarPaciente";
import HistoricoDentario from "./pages/backoffice/HistoricoDentario";
import PlanoDeTratamento from "./pages/backoffice/PlanoDeTratamento";
import HistoricoMedico from "./pages/backoffice/HistoricoMedico";
import ExamesClinicos from "./pages/backoffice/ExamesClinicos";
import HabitosEstiloVida from "./pages/backoffice/HabitosEstiloVida";
import HistoricoDeclaracoes from "./pages/backoffice/HistoricoDeclaracoes";
import Dependentes from "./pages/backoffice/Dependentes";
import NotasObservacoes from "./pages/backoffice/NotasObservacoes";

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
        <Route path="/backoffice/criar-medico" element={<CriarMedico />} />
        <Route path="/backoffice/pacientes" element={<Pacientes />} />
        <Route path="/backoffice/pacientes/criar" element={<CriarPaciente />} />
        <Route
          path="/backoffice/pacientes/criar/historico-dentario"
          element={<HistoricoDentario />}
        />
        <Route
          path="/backoffice/pacientes/criar/plano-tratamento"
          element={<PlanoDeTratamento />}
        />
        <Route
          path="/backoffice/pacientes/criar/historico-medico"
          element={<HistoricoMedico />}
        />
        <Route
          path="/backoffice/pacientes/criar/exames-clinicos"
          element={<ExamesClinicos />}
        />
        <Route
          path="/backoffice/pacientes/criar/habitos"
          element={<HabitosEstiloVida />}
        />
        <Route
          path="/backoffice/pacientes/criar/historico-declaracoes"
          element={<HistoricoDeclaracoes />}
        />
        <Route
          path="/backoffice/pacientes/criar/dependentes"
          element={<Dependentes />}
        />
        <Route
          path="/backoffice/pacientes/criar/notas-observacoes"
          element={<NotasObservacoes />}
        />
        {/* Adicionar outras rotas de backoffice aqui, por exemplo: */}
        {/* <Route path="/backoffice/agenda" element={<Agenda />} /> */}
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
