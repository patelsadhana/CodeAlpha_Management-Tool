import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-2xl">
        <div className="grid md:grid-cols-2">
          <div className="flex flex-col gap-6 bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-800 p-10 text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-white/80">Rsana</p>
              <h2 className="mt-3 text-3xl font-semibold">Collaborate with clarity</h2>
            </div>
            <p className="text-sm text-white/80">
              Set up your workspace with teams, templates, and automation ready to go.
            </p>
            <div className="space-y-3 text-xs text-white/80">
              <p>• Secure SSO ready</p>
              <p>• Drag & drop boards</p>
              <p>• Real-time notifications</p>
            </div>
          </div>

          <div className="bg-white p-8 sm:p-10">
            <h2 className="text-3xl font-semibold text-slate-900">Create account</h2>
            <p className="mt-1 text-sm text-slate-500">Teams, leaders, and collaborators welcome</p>
            {error && <p className="mt-4 text-sm text-rose-500">{error}</p>}

            <form onSubmit={submit} className="mt-6 space-y-5">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Full name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Alex Morgan"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Work email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="team@company.com"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                  placeholder="Create a secure password"
                  required
                />
              </div>
              <button type="submit" className="primary-btn w-full justify-center">
                Sign up
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-sky-600 hover:text-sky-500">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
