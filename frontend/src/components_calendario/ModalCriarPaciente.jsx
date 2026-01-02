import { useState } from "react";
import { pacientesService } from "../services/pacientesService";

export default function ModalCriarPaciente({
  aberto,
  aoFechar,
  aoConfirmar,
}) {
  const [form, setForm] = useState({
    nome: "",
    data_nasc: "",
    estado_civil: "",
    n_utente: "",
    genero: "",
    profissao: "",
    nif: "",
    contacto_tel: "",
    email: "",
    morada: "",
    cod_postal: "",
    id_subsistemas_saude: "",
  });

  if (!aberto) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const payload = {
        email: form.email,
        nome: form.nome,
        n_utente: form.n_utente || null,
        data_nasc: form.data_nasc || null,
        contacto_tel: form.contacto_tel || null,
        profissao: form.profissao || null,
        morada: form.morada || null,
        cod_postal: form.cod_postal || null,
        nif: form.nif || null,
        id_subsistemas_saude: form.id_subsistemas_saude || null,
      };

      const res = await pacientesService.criar(payload);

      aoConfirmar(res);
    } catch (err) {
      alert(err.response?.data?.message || "Erro ao criar paciente");
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-paciente">
        <h3>Criar Paciente</h3>

        <form onSubmit={handleSubmit}>
          <input
            name="nome"
            placeholder="Nome completo"
            value={form.nome}
            onChange={handleChange}
            required
          />

          <input
            type="date"
            name="data_nasc"
            value={form.data_nasc}
            onChange={handleChange}
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="contacto_tel"
            placeholder="Telefone"
            value={form.contacto_tel}
            onChange={handleChange}
          />

          <input
            name="nif"
            placeholder="NIF"
            value={form.nif}
            onChange={handleChange}
          />

          <input
            name="morada"
            placeholder="Morada"
            value={form.morada}
            onChange={handleChange}
          />

          <input
            name="cod_postal"
            placeholder="Código Postal"
            value={form.cod_postal}
            onChange={handleChange}
          />

          <div className="modal-acoes">
            <button type="button" onClick={aoFechar}>
              Cancelar
            </button>
            <button type="submit">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
