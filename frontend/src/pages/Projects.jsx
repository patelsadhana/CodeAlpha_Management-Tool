import { useEffect, useState } from 'react';
import axios from '../utils/axiosInstance';

function ProjectsPage() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    axios.get('/projects').then((res) => {
      setProjects(res.data);
    });
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Projects</p>
        <h2 className="text-3xl font-semibold text-slate-900">Your active workspaces</h2>
        <p className="text-sm text-slate-500">Manage projects, invite teammates, and stay aligned.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 text-sm text-slate-500">
            No projects yet. Create one from the dashboard to get started.
          </div>
        )}

        {projects.map((project) => (
          <article
            key={project._id}
            className="glass-panel flex flex-col gap-3 rounded-3xl border border-white/40 bg-white/90 p-6 shadow-xl"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Project</p>
                <h3 className="text-2xl font-semibold text-slate-900">{project.name}</h3>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                {project.members?.length || 0} members
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
              <span className="text-xs uppercase tracking-[0.5em] text-slate-400">•</span>
              <span>Workspace collaboration</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {project.members?.map((member) => (
                <span
                  key={member._id}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600"
                >
                  <span className="h-5 w-5 rounded-full bg-slate-200 text-center text-xs uppercase text-slate-600">
                    {member.name?.slice(0, 2)}
                  </span>
                  {member.name}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProjectsPage;
