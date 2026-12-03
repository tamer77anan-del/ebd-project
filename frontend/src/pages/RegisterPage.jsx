import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { register } from "../api/auth.js";

function RegisterPage({ onLogIn }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const session = await register(name, email, password, role);
      onLogIn(session);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="page form" onSubmit={handleSubmit}>
      <h2>Register</h2>
      {error && <p className="error">{error}</p>}
      <label htmlFor="name">Name</label>
      <input id="name" value={name} required onChange={(e) => setName(e.target.value)} />
      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={email} required onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="password">Password</label>
      <input id="password" type="password" minLength={8} value={password} required onChange={(e) => setPassword(e.target.value)} />
      <p className="hint">At least 8 characters</p>
      <label htmlFor="role">I am</label>
      <select id="role" value={role} required onChange={(e) => setRole(e.target.value)}>
        <option value="">Choose one</option>
        <option value="guest">A guest, looking for a chalet</option>
        <option value="owner">A chalet owner</option>
      </select>
      <button type="submit">Register</button>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}

export default RegisterPage;
