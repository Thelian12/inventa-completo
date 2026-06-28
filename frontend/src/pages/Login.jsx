import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { login as apiLogin } from "../services/api";
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Llamada a nuestra API simulada (ahora devuelve el rol)
      const data = await apiLogin(username, password);
      
      // 2. Guardamos en el AuthContext
      login(data);

      // 3. Redirección basada en el ROL
      // Si el rol es admin, va al dashboard, si es cliente, a su propia vista
      if (data.rol === 'admin') {
        navigate("/app/dashboard");
      } else {
        navigate("/app/cliente");
      }

    } catch (err) {
      setError(err.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <h1>📦 INVENTA</h1>
          <p>Gestión de Inventario — Colombia</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error">{error}</div>}
          
          <div className="field">
            <label>Usuario</label>
            <input 
              type="text" 
              placeholder="admin o cliente" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
            />
          </div>

          <div className="field">
            <label>Contraseña</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "INGRESANDO..." : "INICIAR SESIÓN"}
          </button>
        </form>

        <div className="login-footer-links">
          <button onClick={() => navigate('/restablecer')} className="link-btn">
            ¿Olvidaste tu contraseña?
          </button>
          <button onClick={() => navigate('/')} className="link-btn back">
            ← Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
}