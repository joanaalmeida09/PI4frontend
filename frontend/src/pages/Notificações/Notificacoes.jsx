import { useEffect, useState } from "react";
import NotificacoesService from "./NotificacoesService";
import { FaBell } from "react-icons/fa";
import "../../styles/notificacoes.css";

export default function Notificacoes() {
  const [notificacoes, setNotificacoes] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregarDados = async () => {
      setErro("");

      try {
        const tiposRes = await NotificacoesService.listarTiposNotificacoes();
        if (!tiposRes) throw new Error();
        setTipos(tiposRes.tipos);

        const notificacoesRes = await NotificacoesService.listarNotificacoes();
        if (!notificacoesRes) throw new Error();
        setNotificacoes(notificacoesRes.notificacoes);
      } catch {
        setErro("Erro ao carregar notificações.");
      } finally {
        setLoading(false);
      }
    };

    carregarDados();
  }, []);

  const obterDesignacaoTipo = (idTipo) => {
    const tipo = tipos.find((t) => t.id_tipo_notificacoes === idTipo);
    return tipo ? tipo.designacao : "Sem tipo";
  };

  const marcarTodasComoLidas = async () => {
    const sucesso = await NotificacoesService.marcarTodasComoLidas();
    if (sucesso) {
      setNotificacoes(prev => prev.map(n => ({ ...n, lida: true })));
    }
  };

  if (loading) return <p>A carregar notificações...</p>;
  if (erro) return <p className="login-error">{erro}</p>;

  const naoLidas = notificacoes.filter(n => !n.lida).length;

  return (
    <div className="notificacoes-page">
      <div className="notificacoes-container">
        <div className="notificacoes-header-container">
          <h1>Notificações</h1>
          {naoLidas > 0 && (
            <button className="btn-marcar-todas-lidas" onClick={marcarTodasComoLidas}>
              Marcar todas como lidas
            </button>
          )}
        </div>

        {notificacoes.length === 0 ? (
          <p className="sem-notificacoes">Não existem notificações.</p>
        ) : (
          <ul className="lista-notificacoes">
            {notificacoes.map((n) => (
              <li key={n.id_notificacoes} className={`notificacao-card ${n.lida ? 'lida' : 'nao-lida'}`}>
                <div className="notificacao-content">
                  <span className="tipo-notificacao">
                    {obterDesignacaoTipo(n.id_tipo_notificacoes)}
                  </span>
                  <p>{n.descricao}</p>
                </div>
                {!n.lida && <span className="badge-nova">NOVA</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
