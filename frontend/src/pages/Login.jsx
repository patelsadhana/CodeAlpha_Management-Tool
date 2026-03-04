import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-2xl">
        <div className="grid md:grid-cols-2">
          <div className="hidden md:flex flex-col gap-6 bg-gradient-to-br from-sky-600 to-indigo-600 p-10 text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-white/80">Rsana</p>
              <h2 className="mt-3 text-3xl font-semibold">Real work management</h2>
            </div>
            <p className="text-sm text-white/80">
              Join your team in tracking delivery, sharing context, and keeping commitments visible every sprint.
            </p>
            <div className="space-y-3 text-xs text-white/80">
              <p>• Kanban-ready boards</p>
              <p>• Live notifications</p>
              <p>• Tailored priorities</p>
            </div>
          </div>

          <div className="bg-white p-8 sm:p-10">
            <h2 className="text-3xl font-semibold text-slate-900">Sign in</h2>
            <p className="mt-1 text-sm text-slate-500">Securely access your workspace</p>
            {error && <p className="mt-4 text-sm text-rose-500">{error}</p>}

            <form onSubmit={submit} className="mt-6 space-y-5">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@example.com"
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
                  placeholder="••••••••"
                  required
                />
              </div>
              <button type="submit" className="primary-btn w-full justify-center">
                Sign in
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Don’t have an account?{' '}
              <Link to="/register" className="font-semibold text-sky-600 hover:text-sky-500">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
