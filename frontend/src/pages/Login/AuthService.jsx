import { api } from "../../services/api";

class AuthService {
  async login(email, palavra_passe) {
    try {
      const res = await api.post(
        "/auth/login",
        { email, palavra_passe }
      );

      if (res.data && res.data.token && res.data.user) {
        console.log("DEBUG - Dados do backend:", res.data.user);
        
        const utilizador = {
          token: res.data.token,
          id_utilizadores: res.data.user.id_utilizadores,
          id_tipo_utilizadores: res.data.user.id_tipo_utilizadores,
          id_perfis: res.data.user.id_perfis,
          nome_completo: res.data.user.nome_completo,
          email: res.data.user.email,
          consentimento_estado: res.data.consentimento_estado,
          email: email, 
        };

        console.log("DEBUG - Objeto guardado no localStorage:", utilizador);

        // Guarda no localStorage apenas dados essenciais
        localStorage.setItem("utilizador", JSON.stringify(utilizador));
        localStorage.setItem("token", res.data.token);

        return utilizador;
      } else {
        return false; // falha de autenticação
      }
    } catch (err) {
      console.error("Erro na tentativa de login:", err.response?.data || err);
      return false;
    }
  }

  logout() {
    localStorage.removeItem("utilizador");
    localStorage.removeItem("token");
  }

  getCurrentUtilizador() {
    return JSON.parse(localStorage.getItem("utilizador"));
  }

  getToken() {
    return localStorage.getItem("token");
  }
}

export default new AuthService();
