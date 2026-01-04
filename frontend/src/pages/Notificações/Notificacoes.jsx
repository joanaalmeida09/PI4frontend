import { useEffect, useState } from "react";
import NotificacoesService from "./NotificacoesService";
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

  if (loading) return <p>A carregar notificações...</p>;
  if (erro) return <p className="login-error">{erro}</p>;

  return (
    <div className="notificacoes-page">  {/* <-- wrapper da página */}
      <div className="notificacoes-container">
        <h1>Notificações</h1>

        {notificacoes.length === 0 ? (
          <p className="sem-notificacoes">Não existem notificações.</p>
        ) : (
          <ul className="lista-notificacoes">
            {notificacoes.map((n) => (
              <li key={n.id_notificacoes} className="notificacao-card">
                <span className="tipo-notificacao">
                  {obterDesignacaoTipo(n.id_tipo_notificacoes)}
                </span>
                <p>{n.descricao}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
