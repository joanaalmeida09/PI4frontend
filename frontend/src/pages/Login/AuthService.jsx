import axios from "axios";

class AuthService {
  async login(email, palavra_passe) {
    try {
      const res = await axios.post(
        "https://pi4backend.onrender.com/auth/login",
        { email, palavra_passe }
      );

      if (res.data && res.data.token && res.data.user) {
        const utilizador = {
          token: res.data.token,
          id_utilizadores: res.data.user.id_utilizadores,
          id_tipo_utilizadores: res.data.user.id_tipo_utilizadores,
          id_perfis: res.data.user.id_perfis,
          email: email,
          nome: res.data.user.nome,
          apelido: res.data.user.apelido,
          nome_completo: res.data.user.nome_completo,
          consentimento_estado: res.data.consentimento_estado,
        };

        // Guarda no localStorage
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
