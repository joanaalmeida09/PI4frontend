import { useState } from "react";

export default function ModalAbrirHorarioPontual({
  aberto,
  medicos = [],
  dataSelecionada,
  aoFechar,
  aoConfirmar,
}) {
  const [hora, setHora] = useState("15:00");
  const [duracao, setDuracao] = useState("30");
  const [notas, setNotas] = useState("");

  if (!aberto) return null;

  function handleSubmit(e) {
    e.preventDefault();

    aoConfirmar({
      data: dataSelecionada.toISOString().split("T")[0],
      hora,
      duracao,
      notas,
    });
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-horario">
        <h3>Abrir Horário Pontual</h3>

        <div className="modal-info-box">
          <span>ℹ️</span>
          <p>
            Esta opção abre um período extra de atendimento apenas neste dia.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="campo">
            <label>Data</label>
            <input
              type="text"
              value={dataSelecionada.toLocaleDateString("pt-PT")}
              disabled
            />
          </div>

          <div className="linha-dupla">
            <div className="campo">
              <label>Horário</label>
              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label>Duração (min)</label>
              <select
                value={duracao}
                onChange={(e) => setDuracao(e.target.value)}
              >
                <option value="15">15</option>
                <option value="30">30</option>
                <option value="35">35</option>
                <option value="45">45</option>
                <option value="60">60</option>
              </select>
            </div>
          </div>

          <div className="campo">
            <label>Notas</label>
            <textarea
              placeholder="Escreve algo aqui..."
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
            />
          </div>

          <div className="modal-acoes">
            <button
              type="button"
              className="btn-secundario"
              onClick={aoFechar}
            >
              Cancelar
            </button>

            <button type="submit" className="btn-primario">
              Confirmar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
