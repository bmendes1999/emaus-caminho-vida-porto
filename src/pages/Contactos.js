import { useState } from "react";
import { supabase } from "../supabase";
import "../style/contactos.css";

const Contactos = () => {
  const [formData, setFormData] = useState({ nome: "", email: "", mensagem: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from("mensagens_contacto").insert([
      { nome: formData.nome, email: formData.email, mensagem: formData.mensagem }
    ]);

    setLoading(false);

    if (error) {
      alert("Erro ao enviar. Tenta novamente.");
      console.error(error);
    } else {
      alert("Mensagem enviada com sucesso! Entraremos em contacto.");
      setFormData({ nome: "", email: "", mensagem: "" });
    }
  };

  return (
    <div className="contactos-container">
      <section className="contactos-header">
        <h1>Contactos</h1>
        <p>Estamos disponíveis para ajudar. Fala connosco!</p>
      </section>

      <section className="contactos-info">
        
        {/* MORADAS */}
        <div className="info-grupo">
          <h2>Moradas</h2>
          <div className="morada-bloco">
            <h3>Casa</h3>
            <p>Rua do Bonjardim, 1290</p>
            <p>4000-307 Porto</p>
            <a href="https://www.google.com/maps/search/?api=1&query=Rua+do+Bonjardim+1290+4000-307+Porto" target="_blank" rel="noopener noreferrer">Ver no mapa ↗</a>
          </div>
          <div className="morada-bloco">
            <h3>Espaço Solidário</h3>
            <p>Rua de Serpa Pinto, 556</p>
            <p>4250-050 Porto</p>
            <a href="https://www.google.com/maps/search/?api=1&query=Rua+de+Serpa+Pinto+556+4250-050+Porto" target="_blank" rel="noopener noreferrer">Ver no mapa ↗</a>
          </div>
        </div>

        {/* CONTACTOS DIRETOS */}
        <div className="info-grupo">
          <h2>Contactos</h2>
          <p><strong>Telemóvel:</strong> <a href="tel:+351919829496">919 829 496</a></p>
          <p><strong>Telefone:</strong> <a href="tel:+351222024018">22 202 4018</a></p>
          <p><strong>E-mail:</strong> <a href="mailto:emauscaminhoevidaporto@gmail.com">emauscaminhoevidaporto@gmail.com</a></p>
        </div>

        {/* HORÁRIOS */}
        <div className="info-grupo">
          <h2>Horários de funcionamento do armazém</h2>
          <p><strong>Terça a Sexta-feira:</strong> 09h - 12h30</p>
          <p><strong>Sábado:</strong> 09h - 12h30 | 15h - 18h</p>
          <p><strong>Domingo, Segunda e feriados:</strong> Encerrado</p>
        </div>

        {/* FORMULÁRIO */}
        <div className="info-grupo formulario-limpo">
          <h2>Envia-nos uma mensagem</h2>
          <form onSubmit={handleSubmit} className="contactos-form">
            <div className="form-linha">
              <input type="text" name="nome" placeholder="O teu nome" value={formData.nome} onChange={handleChange} required />
              <input type="email" name="email" placeholder="O teu email" value={formData.email} onChange={handleChange} required />
            </div>
            <textarea name="mensagem" placeholder="Escreve aqui a tua mensagem..." value={formData.mensagem} onChange={handleChange} required rows="5" />
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "A enviar..." : "Enviar mensagem →"}
            </button>
          </form>
        </div>

      </section>
    </div>
  );
};

export default Contactos;