import { useState } from 'react';
import axios from '../utils/axiosInstance';

function NewProjectModal({ close, onCreated }) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Project name is required');
      return;
    }
    try {
      setSubmitting(true);
      const { data } = await axios.post('/projects', { name: name.trim() });
      setSubmitting(false);
      onCreated(data);
      close();
    } catch (err) {
      setSubmitting(false);
      setError(err.response?.data?.message || 'Unable to create project');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/20 bg-white/90 p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-900">Create new project</h3>
          <button onClick={close} className="text-sm font-semibold text-slate-500 hover:text-slate-900">
            Close
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">Give the project a name so your team can find it.</p>
        {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <label className="block text-xs uppercase tracking-[0.3em] text-slate-400">
            Project name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder="Product Launch"
            autoFocus
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={close}
              className="secondary-btn text-sm font-semibold"
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="primary-btn text-sm font-semibold" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewProjectModal;
