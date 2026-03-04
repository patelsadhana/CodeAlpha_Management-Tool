import { useContext, useEffect } from 'react';
import { TaskContext } from '../context/TaskContext';
import { SearchContext } from '../context/SearchContext';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const statusMeta = {
  'To Do': { accent: 'text-rose-500', border: 'border-rose-100' },
  'In Progress': { accent: 'text-amber-500', border: 'border-amber-100' },
  Review: { accent: 'text-sky-500', border: 'border-sky-100' },
  Done: { accent: 'text-emerald-500', border: 'border-emerald-100' },
};

const priorityStyles = {
  Low: 'bg-emerald-100 text-emerald-700',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-rose-100 text-rose-700',
};

function KanbanBoard({ projectId, openTask }) {
  const { state, fetchTasks, updateTask } = useContext(TaskContext);
  const { query } = useContext(SearchContext);

  useEffect(() => {
    if (projectId || query) {
      fetchTasks(projectId, query);
    }
  }, [projectId, query]);

  const columns = ['To Do', 'In Progress', 'Review', 'Done'];

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) {
      updateTask(draggableId, {
        status: destination.droppableId,
      });
    }
  };

  const filteredTasks = (status) =>
    state.tasks.filter(
      (task) =>
        task.status === status &&
        (!query || task.title.toLowerCase().includes(query.toLowerCase()))
    );

  const formatDate = (value) => {
    if (!value) return 'No due date';
    return new Date(value).toLocaleDateString();
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {columns.map((column) => (
          <Droppable key={column} droppableId={column}>
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex min-h-[480px] flex-col rounded-3xl bg-white/90 p-4 shadow-sm border border-white/40"
              >
                <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-500">{column}</h3>
              <span className={`text-xs font-semibold ${statusMeta[column].accent}`}>
                {filteredTasks(column).length}
              </span>
            </div>

            <div className="mt-3 flex-1 space-y-3">
              {filteredTasks(column).length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-500">
                  No tasks in this lane yet.
                </div>
              )}

              {filteredTasks(column).map((task, index) => (
                <Draggable key={task._id} draggableId={task._id} index={index}>
                  {(prov) => (
                    <div
                      ref={prov.innerRef}
                          {...prov.draggableProps}
                          {...prov.dragHandleProps}
                          className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-lg cursor-pointer"
                          onClick={() => openTask(task)}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                            <span className={`text-[10px] font-semibold uppercase rounded-full px-2 py-0.5 ${priorityStyles[task.priority]}`}>
                              {task.priority || 'Low'}
                            </span>
                          </div>
                          {task.description && (
                            <p className="mt-2 text-xs text-slate-500 overflow-hidden text-ellipsis whitespace-normal max-h-10">
                              {task.description}
                            </p>
                          )}
                          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              📅 <span>{formatDate(task.dueDate)}</span>
                            </span>
                            <div className="flex items-center gap-2">
                              {task.assignedTo ? (
                                task.assignedTo.avatar ? (
                                  <img
                                    src={task.assignedTo.avatar}
                                    alt={task.assignedTo.name}
                                    className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                                  />
                                ) : (
                                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-600">
                                    {task.assignedTo.name
                                      .split(' ')
                                      .map((part) => part[0])
                                      .join('')
                                      .slice(0, 2)
                                      .toUpperCase()}
                                  </span>
                                )
                              ) : (
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                                  ?
                                </span>
                              )}
                              <span>
                                {task.assignedTo?.name || 'Unassigned'}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                </div>

                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}

export default KanbanBoard;
