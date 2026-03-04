import { createContext, useReducer, useEffect, useContext } from 'react';
import axios from '../utils/axiosInstance';
import { SocketContext } from './SocketContext';

const initialState = { tasks: [] };
const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_TASKS':
      return { ...state, tasks: action.payload };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t._id === action.payload._id ? action.payload : t
        ),
      };
    default:
      return state;
  }
};

export const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { socket } = useContext(SocketContext);

  useEffect(() => {
    if (socket) {
      socket.on('task:updated', (task) => {
        dispatch({ type: 'UPDATE_TASK', payload: task });
      });
    }
  }, [socket]);

  const fetchTasks = async (projectId, searchTerm) => {
    const params = new URLSearchParams();
    if (projectId) params.append('projectId', projectId);
    if (searchTerm) params.append('search', searchTerm);
    const query = params.toString();
    const { data } = await axios.get(`/tasks${query ? `?${query}` : ''}`);
    dispatch({ type: 'SET_TASKS', payload: data });
  };

  const createTask = async (task) => {
    const { data } = await axios.post('/tasks', task);
    dispatch({ type: 'ADD_TASK', payload: data });
    socket.emit('task:update', data);
  };

  const updateTask = async (id, update) => {
    const { data } = await axios.put(`/tasks/${id}`, update);
    dispatch({ type: 'UPDATE_TASK', payload: data });
    socket.emit('task:update', data);
  };

  return (
    <TaskContext.Provider value={{ state, fetchTasks, createTask, updateTask }}>
      {children}
    </TaskContext.Provider>
  );
};
