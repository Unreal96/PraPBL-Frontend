import { useState } from 'react';
import { useAuth } from '../AuthContext';
import './Auth.css';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register({ fullName, email, password });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registrasi gagal');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Sistem Peminjaman Ruangan Kampus</h1>
        <h2>Daftar Akun Baru</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nama Lengkap</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn-primary">Daftar</button>
        </form>
        <p className="auth-link">
          Sudah punya akun? <a href="/login" onClick={(e) => { e.preventDefault(); window.location.href = '/login'; }}>Login di sini</a>
        </p>
        <div className="auth-info">
          <small>💡 Akun baru akan terdaftar sebagai User. Anda dapat membuat peminjaman ruangan setelah registrasi.</small>
        </div>
      </div>
    </div>
  );
}
