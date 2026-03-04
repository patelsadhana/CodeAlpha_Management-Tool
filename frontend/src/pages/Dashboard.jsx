import { useContext, useEffect, useMemo, useState } from 'react';
import KanbanBoard from '../components/KanbanBoard';
import TaskModal from '../components/TaskModal';
import NewProjectModal from '../components/NewProjectModal';
import NewTaskModal from '../components/NewTaskModal';
import { TaskContext } from '../context/TaskContext';
import axios from '../utils/axiosInstance';

const statusColumns = ['To Do', 'In Progress', 'Review', 'Done'];

const statusDotClass = (status) => {
  switch (status) {
    case 'To Do':
      return 'bg-rose-400';
    case 'In Progress':
      return 'bg-amber-400';
    case 'Review':
      return 'bg-sky-400';
    case 'Done':
      return 'bg-emerald-400';
    default:
      return 'bg-slate-400';
  }
};

function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [openTask, setOpenTask] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const { state } = useContext(TaskContext);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const loadProjects = async () => {
      try {
        const res = await axios.get('/projects');
        if (cancelled) return;
        setProjects(res.data);
      } catch (err) {
        if (!cancelled) setProjectsError('Unable to load projects');
      } finally {
        if (!cancelled) setProjectsLoading(false);
      }
    };
    loadProjects();
    return () => {
      cancelled = true;
    };
  }, [selectedProjectId]);

  useEffect(() => {
    if (!selectedProjectId && projects.length) {
      setSelectedProjectId(projects[0]._id);
    }
  }, [projects, selectedProjectId]);

  const selectedProject = projects.find((project) => project._id === selectedProjectId) || null;
  const projectTasks = useMemo(
    () => state.tasks.filter((task) => task.projectId === selectedProjectId),
    [state.tasks, selectedProjectId]
  );

  const totalTasks = projectTasks.length;
  const statusCounts = statusColumns.reduce((acc, status) => {
    acc[status] = projectTasks.filter((task) => task.status === status).length;
    return acc;
  }, {});

  const doneCount = statusCounts['Done'] || 0;
  const progress = totalTasks ? Math.round((doneCount / totalTasks) * 100) : 0;

  const now = new Date();
  const upcomingCount = projectTasks.filter((task) => {
    if (!task.dueDate) return false;
    const diff = (new Date(task.dueDate) - now) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 7;
  }).length;

  const overdueCount = projectTasks.filter((task) => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < now;
  }).length;

  const handleProjectCreated = (project) => {
    setProjects((prev) => [...prev, project]);
    setSelectedProjectId(project._id);
  };

  const showNewTaskForm = () => {
    if (!selectedProjectId) return alert('Select or create a project first');
    setShowTaskModal(true);
  };

  return (
    <>
      <section className="glass-panel space-y-6 p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Active project</p>
            <h1 className="text-3xl font-semibold text-slate-900">
              {selectedProject?.name || 'Select a project'}
            </h1>
          </div>
          <div className="text-sm text-slate-500">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Progress</p>
            <p className="text-2xl font-semibold text-slate-900">{progress}% complete</p>
          </div>
        </div>
        <p className="text-sm text-slate-500">
          {selectedProject
            ? selectedProject.description ||
              'Keep tasks aligned, discuss blockers, and deliver predictable sprints.'
            : 'Pick a project or create a new one to start planning work here.'}
        </p>
        <div className="space-y-3">
          <div className="h-2 w-full rounded-full bg-slate-200">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            Done {doneCount} of {totalTasks} tasks
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Due soon</p>
            <p className="text-2xl font-semibold text-slate-900">{upcomingCount}</p>
            <p className="text-xs text-slate-500">Next 7 days</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Overdue</p>
            <p className="text-2xl font-semibold text-rose-500">{overdueCount}</p>
            <p className="text-xs text-slate-500">Need attention</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {statusColumns.map((status) => (
            <div
              key={status}
              className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
            >
              <span className={`h-2 w-2 rounded-full ${statusDotClass(status)}`} />
              {status}: {statusCounts[status] || 0}
            </div>
          ))}
        </div>
      </section>

      <section className="glass-panel space-y-4 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Project selector</p>
            {projectsLoading ? (
              <p className="text-sm text-slate-500">Loading projects…</p>
            ) : projects.length ? (
              <select
                value={selectedProjectId || ''}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="input-field"
              >
                <option value="">-- choose project --</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-500">
                {projectsError || 'No projects found — create one to get started.'}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={showNewTaskForm}
              className="primary-btn text-sm font-semibold"
              disabled={!selectedProjectId}
            >
              + New Task
            </button>
            <button onClick={() => setShowProjectModal(true)} className="secondary-btn text-sm font-semibold">
              + New Project
            </button>
          </div>
        </div>

        <KanbanBoard projectId={selectedProjectId} openTask={setOpenTask} />
      </section>

      {showTaskModal && (
        <NewTaskModal projectId={selectedProjectId} close={() => setShowTaskModal(false)} />
      )}
      {showProjectModal && (
        <NewProjectModal
          close={() => setShowProjectModal(false)}
          onCreated={handleProjectCreated}
        />
      )}
      <TaskModal task={openTask} close={() => setOpenTask(null)} />
    </>
  );
}

export default Dashboard;
