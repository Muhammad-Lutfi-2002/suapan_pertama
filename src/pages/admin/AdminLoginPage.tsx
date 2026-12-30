import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLockup } from '../../components/common/BrandLogo';

export function AdminLoginPage() {
  const { loginAdmin } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('ratna.owner@suapanpertama.id');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState<'OWNER' | 'ADMIN'>('OWNER');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAdmin(email, role);
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-line max-w-md w-full p-8 space-y-6">
        <div className="space-y-2">
          <span className="inline-flex rounded-2xl border border-line bg-canvas px-5 py-4">
            <BrandLockup className="h-28 w-auto" />
          </span>
          <h1 className="text-xl font-bold text-ink pt-2">
            Masuk Admin Dashboard
          </h1>
          <p className="text-xs text-muted">
            Pilih peran simulasi untuk menguji hak akses Owner atau Admin Operasional sesuai SRS BAB III.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              Peran Akses (Simulasi)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setRole('OWNER');
                  setEmail('ratna.owner@suapanpertama.id');
                }}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold ${
                  role === 'OWNER'
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'border-line text-muted'
                }`}
              >
                Owner (Penuh)
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('ADMIN');
                  setEmail('sinta.admin@suapanpertama.id');
                }}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold ${
                  role === 'ADMIN'
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'border-line text-muted'
                }`}
              >
                Admin Operasional
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1">Kata Sandi</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Masuk ke Dashboard</span>
          </button>
        </form>

        <div className="pt-4 border-t border-line text-center">
          <Link to="/" className="text-xs font-semibold text-muted hover:text-primary">
            Kembali ke Customer Website
          </Link>
        </div>
      </div>
    </div>
  );
}
