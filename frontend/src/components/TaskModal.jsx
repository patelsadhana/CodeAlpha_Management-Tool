import { useContext, useEffect, useState } from 'react';
import { SocketContext } from '../context/SocketContext';
import { AuthContext } from '../context/AuthContext';
import axios from '../utils/axiosInstance';

const priorityOptions = ['Low', 'Medium', 'High'];
const statusOptions = ['To Do', 'In Progress', 'Review', 'Done'];
const imagePattern = /\.(jpe?g|png|gif|webp|avif)$/i;

const resolveAttachmentUrl = (url = '') => {
  if (!url) return '';
  if (url.startsWith('/uploads')) {
    return `/api${url}`;
  }
  return url;
};

function TaskModal({ task, close }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [details, setDetails] = useState({
    title: '',
    description: '',
    priority: 'Low',
    dueDate: '',
    assignedTo: '',
    status: 'To Do',
  });
  const [users, setUsers] = useState([]);
  const [localAttachments, setLocalAttachments] = useState([]);
  const { socket } = useContext(SocketContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (task) {
      setDetails({
        title: task.title,
        description: task.description || '',
        priority: task.priority || 'Low',
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
        assignedTo: task.assignedTo?._id || '',
        status: task.status || 'To Do',
      });
      setLocalAttachments(task.attachments || []);
      axios.get(`/comments?taskId=${task._id}`).then((res) => setComments(res.data));
    }
  }, [task]);

  useEffect(() => {
    axios.get('/auth/users').then((res) => setUsers(res.data));
  }, []);

  const addComment = async () => {
    if (!text.trim()) return;
    const body = { taskId: task._id, text };
    const res = await axios.post('/comments', body);
    setComments((prev) => [...prev, res.data]);
    socket.emit('comment:add', res.data);
    setText('');
  };

  const saveDetails = async () => {
    const { data } = await axios.put(`/tasks/${task._id}`, details);
    socket.emit('task:update', data);
  };

  const uploadFile = async (file) => {
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    const { data } = await axios.post(`/tasks/${task._id}/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setLocalAttachments(data.attachments || []);
    socket.emit('task:update', data);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadFile(file);
      event.target.value = '';
    }
  };

  const deleteAttachment = async (attachmentId) => {
    try {
      const { data } = await axios.delete(`/tasks/${task._id}/attachments/${attachmentId}`);
      setLocalAttachments(data.attachments || []);
      socket.emit('task:update', data);
    } catch (err) {
      console.error('Failed to delete attachment', err);
    }
  };

  const commentPlaceholder = user?.name
    ? `@${user.name.split(' ')[0]} share an update`
    : 'Add a comment';

  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/70 p-4">
      <div className="w-full max-w-5xl rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex flex-col lg:flex-row">
          <div className="w-full space-y-6 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Task</p>
                <h2 className="text-2xl font-semibold text-slate-900">{details.title}</h2>
              </div>
              <button onClick={close} className="text-sm font-semibold text-slate-500 hover:text-slate-900">
                Close
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Description</label>
              <textarea
                value={details.description}
                onChange={(e) => setDetails({ ...details, description: e.target.value })}
                className="input-field h-32 resize-none"
                placeholder="Describe the task, acceptance criteria, etc."
              />
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-500">Priority</label>
                <select
                  value={details.priority}
                  onChange={(e) => setDetails({ ...details, priority: e.target.value })}
                  className="input-field"
                >
                  {priorityOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-500">Due date</label>
                <input
                  type="date"
                  className="input-field"
                  value={details.dueDate}
                  onChange={(e) => setDetails({ ...details, dueDate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-500">Assigned to</label>
                <select
                  value={details.assignedTo}
                  onChange={(e) => setDetails({ ...details, assignedTo: e.target.value })}
                  className="input-field"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-500">Status</label>
                <select
                  value={details.status}
                  onChange={(e) => setDetails({ ...details, status: e.target.value })}
                  className="input-field"
                >
                  {statusOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-500">Attachments</h3>
              {localAttachments?.filter((a) => imagePattern.test(a.filename || a.url)).length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {localAttachments
                    .filter((a) => imagePattern.test(a.filename || a.url))
                    .map((attachment) => {
                      const attachmentUrl = resolveAttachmentUrl(attachment.url);
                      return (
                        <div
                          key={attachment._id || attachment.filename}
                          className="relative h-32 overflow-hidden rounded-2xl border border-slate-200 bg-white/70"
                        >
                          <a
                            href={attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="absolute inset-0"
                          >
                            <img
                              src={attachmentUrl}
                              alt={attachment.filename}
                              className="h-full w-full object-cover"
                            />
                          </a>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              deleteAttachment(attachment._id);
                            }}
                            type="button"
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-xs font-semibold text-rose-600 shadow"
                            aria-label="Delete image"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}
              <div className="space-y-2">
                {localAttachments?.length > 0 ? (
                  localAttachments.map((attachment, idx) => {
                    const attachmentUrl = resolveAttachmentUrl(attachment.url);
                    return (
                      <div
                        key={attachment._id || `${attachment.filename}-${idx}`}
                        className="flex flex-col gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50"
                      >
                        <span className="font-medium">{attachment.filename}</span>
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <a
                            href={attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-slate-500"
                          >
                            Open
                          </a>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              deleteAttachment(attachment._id);
                            }}
                            className="text-xs text-rose-500 underline hover:text-rose-600"
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-3 text-sm text-slate-500">
                    No attachments yet.
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="secondary-btn cursor-pointer">
                  <input type="file" className="hidden" onChange={handleFileUpload} />
                  Add file
                </label>
                <button onClick={saveDetails} className="primary-btn">
                  Save changes
                </button>
              </div>
            </div>
          </div>

          <div className="w-full bg-slate-950 text-white lg:w-2/5 lg:rounded-r-3xl lg:border-l lg:border-slate-900 p-6 space-y-4 sm:rounded-b-3xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase text-slate-400">Comments</h3>
              <span className="text-xs text-slate-400">{comments.length} threads</span>
            </div>
            <div className="space-y-3 max-h-[50vh] overflow-y-auto">
              {comments.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
              {comments.map((c) => (
                <div key={c._id} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3">
                  <p className="text-xs text-slate-300">{c.userId.name}</p>
                  <p className="text-sm text-slate-100">{c.text}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full rounded-2xl border border-white/30 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-400 focus:outline-none"
                rows={3}
                placeholder={commentPlaceholder}
              />
              <button
                onClick={addComment}
                className="primary-btn w-full bg-gradient-to-r from-sky-400 to-indigo-500 text-white"
              >
                Post comment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskModal;
