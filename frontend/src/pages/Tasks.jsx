import { useContext, useEffect, useMemo } from 'react';
import { TaskContext } from '../context/TaskContext';

const statuses = ['To Do', 'In Progress', 'Review', 'Done'];

const formatDate = (value) => {
  if (!value) return 'No due date';
  return new Date(value).toLocaleDateString();
};

function TasksPage() {
  const { state, fetchTasks } = useContext(TaskContext);

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statusSummary = useMemo(() => {
    return statuses.map((status) => {
      const tasks = state.tasks.filter((task) => task.status === status);
      return { status, count: tasks.length };
    });
  }, [state.tasks]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Tasks hub</p>
        <h2 className="text-3xl font-semibold text-slate-900">All work across projects</h2>
        <p className="text-sm text-slate-500">
          Review every task assigned to your projects and stay ahead of overdue deliverables.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statusSummary.map((entry) => (
          <div key={entry.status} className="rounded-2xl border border-slate-200 bg-white/80 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{entry.status}</p>
            <p className="text-3xl font-semibold text-slate-900">{entry.count}</p>
            <p className="text-xs text-slate-500">current lane</p>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6 space-y-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Recent work</p>
            <h3 className="text-xl font-semibold text-slate-900">Latest 10 tasks</h3>
          </div>
          <p className="text-sm text-slate-500">
            {state.tasks.length} tasks loaded from your workspace.
          </p>
        </div>

        <div className="space-y-3">
          {state.tasks.length === 0 && (
            <p className="text-sm text-slate-500">No tasks available yet.</p>
          )}
          {state.tasks.slice(0, 10).map((task) => (
            <article
              key={task._id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-lg font-semibold text-slate-900">{task.title}</h4>
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  {task.status}
                </span>
              </div>
              {task.description && (
                <p className="text-sm text-slate-500 max-h-12 overflow-hidden text-ellipsis">
                  {task.description}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Assigned to:{' '}
                  <strong className="text-slate-900">
                    {task.assignedTo?.name || 'Unassigned'}
                  </strong>
                </span>
                <span>Due {formatDate(task.dueDate)}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TasksPage;
