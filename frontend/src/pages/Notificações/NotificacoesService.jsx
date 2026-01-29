import axios from "axios";
import AuthService from "../../pages/Login/AuthService";

class NotificacoesService {
  constructor() {
    this.API_URL = "https://pi4backend.onrender.com";
  }

  async listarTiposNotificacoes() {
    try {
      const res = await axios.get(
        `${this.API_URL}/tipos-notificacoes`
      );
      return res.data;
    } catch (err) {
      console.error(
        "Erro ao listar tipos de notificações:",
        err.response?.data || err
      );
      return false;
    }
  }

  async listarNotificacoes() {
    try {
      const token = AuthService.getToken();
      const utilizador = AuthService.getCurrentUtilizador();

      if (!token || !utilizador) return false;

      let endpoint = "/notificacoes/paciente";

      if (utilizador.id_tipo_utilizadores === 2) {
        endpoint = "/notificacoes/gestor";
      }

      const res = await axios.get(
        `${this.API_URL}${endpoint}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      return res.data;
    } catch (err) {
      console.error(
        "Erro ao listar notificações:",
        err.response?.data || err
      );
      return false;
    }
  }

  async marcarTodasComoLidas() {
    try {
      const token = AuthService.getToken();
      if (!token) return false;

      await axios.put(
        `${this.API_URL}/notificacoes/marcar-todas-lidas`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      return true;
    } catch (err) {
      console.error(
        "Erro ao marcar notificações como lidas:",
        err.response?.data || err
      );
      return false;
    }
  }
}

export default new NotificacoesService();
