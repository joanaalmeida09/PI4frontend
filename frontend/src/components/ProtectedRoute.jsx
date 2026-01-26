import { Navigate } from "react-router-dom";
import AuthService from "../pages/Login/AuthService";

// Componente para proteger rotas de Backoffice (apenas gestor/admin - tipo 2)
export const ProtectedBackofficeRoute = ({ children }) => {
  const utilizador = AuthService.getCurrentUtilizador();
  
  if (!utilizador) {
    // Não está logado, redireciona para login
    return <Navigate to="/login" replace />;
  }
  
  if (utilizador.id_tipo_utilizadores !== 2) {
    // Não é gestor/admin, sem permissão
    return <Navigate to="/unauthorized" replace />;
  }
  
  // É gestor/admin, pode aceder
  return children;
};

// Componente para proteger rotas de Paciente (apenas paciente - tipo 1)
export const ProtectedPacienteRoute = ({ children }) => {
  const utilizador = AuthService.getCurrentUtilizador();
  
  if (!utilizador) {
    // Não está logado, redireciona para login
    return <Navigate to="/login" replace />;
  }
  
  if (utilizador.id_tipo_utilizadores !== 1) {
    // Não é paciente, sem permissão
    return <Navigate to="/unauthorized" replace />;
  }
  
  // É paciente, pode aceder
  return children;
};
