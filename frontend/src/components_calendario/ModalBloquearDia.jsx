import { useState } from "react";
import "../styles/modalBloquearDia.css";

export default function ModalBloquearDia({
  aberto,
  data,
  aoFechar,
  aoConfirmar,
}) {
  const [motivo, setMotivo] = useState("");

  if (!aberto) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-bloquear">
        <h2>Bloquear Dia</h2>

        <div className="aviso">
          <span>!</span>
          <p>
            Ao bloquear, não é possível marcar novas consultas neste dia
          </p>
        </div>

        <label htmlFor="motivo">Motivo</label>
        <textarea
          id="motivo"
          placeholder="Escreva algo aqui..."
          value={motivo}
          onChange={e => setMotivo(e.target.value)}
        />

        <div className="modal-acoes">
          <button
            className="btn-cancelar"
            onClick={aoFechar}
          >
            Cancelar
          </button>

          <button
            className="btn-confirmar"
            disabled={!motivo.trim()}
            onClick={() => aoConfirmar({ motivo })}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
