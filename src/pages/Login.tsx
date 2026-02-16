import { useState } from 'react';
import { useAuth } from '../AuthContext';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login({ email, password });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login gagal');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Sistem Peminjaman Ruangan Kampus</h1>
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email Anda"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password Anda"
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn-primary">Login</button>
        </form>
        <p className="auth-link">
          Belum punya akun? <a href="/register" onClick={(e) => { e.preventDefault(); window.location.href = '/register'; }}>Daftar di sini</a>
        </p>
        <div className="auth-info">
          <small>💡 Sistem ini mendukung role Admin dan User. Akun baru akan terdaftar sebagai User.</small>
        </div>
      </div>
    </div>
  );
}
