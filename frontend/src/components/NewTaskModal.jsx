import { useContext, useEffect, useMemo, useState } from 'react';
import axios from '../utils/axiosInstance';
import { TaskContext } from '../context/TaskContext';

const priorityOptions = ['Low', 'Medium', 'High'];
const statusOptions = ['To Do', 'In Progress', 'Review', 'Done'];

const defaultDueDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
};

function NewTaskModal({ projectId, close }) {
  const { createTask } = useContext(TaskContext);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(projectId || '');
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: defaultDueDate(),
    assignedTo: '',
    status: 'To Do',
  });
  const [users, setUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [helper, setHelper] = useState('');
  const [addAnother, setAddAnother] = useState(false);

  useEffect(() => {
    const loadMeta = async () => {
      const [projRes, userRes] = await Promise.all([
        axios.get('/projects'),
        axios.get('/auth/users'),
      ]);
      setProjects(projRes.data);
      setUsers(userRes.data);
      if (!projectId && projRes.data.length) {
        setSelectedProject(projRes.data[0]._id);
      }
    };
    loadMeta();
  }, [projectId]);

  const resetForm = () => {
    setForm({
      title: '',
      description: '',
      priority: 'Medium',
      dueDate: defaultDueDate(),
      assignedTo: '',
      status: 'To Do',
    });
    setError('');
    setHelper('');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    if (!selectedProject) {
      setError('Select a project');
      return;
    }
    try {
      setSubmitting(true);
      await createTask({
        ...form,
        title: form.title.trim(),
        projectId: selectedProject,
      });
      setSubmitting(false);
      if (addAnother) {
        resetForm();
        setHelper('Task saved. Add another one.');
      } else {
        close();
      }
    } catch (err) {
      setSubmitting(false);
      setError(err.response?.data?.message || 'Unable to create task');
    }
  };

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setError('');
  };

  const projectOptions = useMemo(() => {
    if (projectId) {
      return projects.filter((project) => project._id === projectId);
    }
    return projects;
  }, [projects, projectId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/90 p-6 shadow-2xl backdrop-blur-xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Add task</h3>
            <p className="text-xs text-slate-500">Create work that aligns with your current sprint.</p>
          </div>
          <button type="button" onClick={close} className="text-sm font-semibold text-slate-500 hover:text-slate-900">
            Cancel
          </button>
        </div>
        {error && <p className="text-sm text-rose-500">{error}</p>}
        {!error && helper && <p className="text-sm text-emerald-500">{helper}</p>}
        <div className="space-y-1">
          <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Project</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="input-field"
          >
            <option value="">-- choose project --</option>
            {projectOptions.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Title</label>
          <input
            value={form.title}
            onChange={handleChange('title')}
            className="input-field"
            placeholder="New task title"
            autoFocus
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Description</label>
          <textarea
            value={form.description}
            onChange={handleChange('description')}
            className="input-field h-24 resize-none"
            placeholder="Describe the work with acceptance criteria."
          />
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Priority</label>
            <select value={form.priority} onChange={handleChange('priority')} className="input-field">
              {priorityOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Due date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={handleChange('dueDate')}
              className="input-field"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Assignable to</label>
            <select value={form.assignedTo} onChange={handleChange('assignedTo')} className="input-field">
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Status</label>
            <select value={form.status} onChange={handleChange('status')} className="input-field">
              {statusOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
            <input
              type="checkbox"
              checked={addAnother}
              onChange={(e) => setAddAnother(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500"
            />
            Add another after saving
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={close} className="secondary-btn text-sm font-semibold" disabled={submitting}>
              Close
            </button>
            <button type="submit" className="primary-btn text-sm font-semibold" disabled={submitting}>
              {submitting ? 'Saving…' : 'Create task'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default NewTaskModal;
