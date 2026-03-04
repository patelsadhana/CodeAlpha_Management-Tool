import { useEffect, useState } from 'react';
import axios from '../utils/axiosInstance';

function TeamPage() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    axios.get('/auth/users').then((res) => setMembers(res.data));
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Team</p>
        <h2 className="text-3xl font-semibold text-slate-900">Your collaborators</h2>
        <p className="text-sm text-slate-500">See who is active, their role, and how to reach them.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {members.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 text-sm text-slate-500">
            No users yet. Invite teammates via the backend or seed data.
          </div>
        )}

        {members.map((person) => (
          <article
            key={person._id}
            className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200 text-lg font-semibold text-slate-700">
                {person.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{person.name}</h3>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{person.role || 'Member'}</p>
              </div>
            </div>
            <p className="text-sm text-slate-500">Email: {person.email}</p>
            <p className="text-xs text-slate-400">Available on your workspace</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default TeamPage;
