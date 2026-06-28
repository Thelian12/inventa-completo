import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // Reutilizamos los mismos estilos para mantener consistencia

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    // Aquí iría tu lógica real de API
    setMensaje("Si el correo existe, recibirás instrucciones en breve.");
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <h1>📦 INVENTA</h1>
          <h2>Recuperar Contraseña</h2>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <p style={{ fontSize: "0.9rem", color: "#666", marginBottom: "20px" }}>
            Ingresa tu correo y te enviaremos un enlace para restablecer tu acceso.
          </p>

          <div className="field">
            <label>Correo Electrónico</label>
            <input 
              type="email" 
              placeholder="correo@gmail.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="login-btn">
            ENVIAR INSTRUCCIONES
          </button>
        </form>

        {mensaje && (
          <div style={{ marginTop: "15px", padding: "10px", background: "#e8f6ef", color: "#27ae60", borderRadius: "5px", fontSize: "0.85rem" }}>
            {mensaje}
          </div>
        )}

        <div className="login-footer-links" style={{ marginTop: "20px" }}>
          <button onClick={() => navigate('/login')} className="link-btn back">
            ← Volver al login
          </button>
        </div>
      </div>
    </div>
  );
}