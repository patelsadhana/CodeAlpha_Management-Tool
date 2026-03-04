const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();


if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is not defined in environment');
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not defined in environment');
  process.exit(1);
}

connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/uploads', express.static('uploads')); 

// routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// basic health
app.get('/', (req, res) => {
    res.send('API running');
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || '*', methods: ['GET', 'POST'] },
});

// expose io to controllers
app.locals.io = io;

// socket logic
let onlineUsers = {};
io.on('connection', (socket) => {
    console.log('New WS connection');

    socket.on('user:online', (userId) => {
        onlineUsers[userId] = socket.id;
        io.emit('onlineUsers', Object.keys(onlineUsers));
    });

    socket.on('task:update', (task) => {
        // broadcast to project room or all
        io.emit('task:updated', task);
    });

    socket.on('comment:add', (comment) => {
        io.emit('comment:added', comment);
    });

    socket.on('disconnect', () => {
        for (const [userId, id] of Object.entries(onlineUsers)) {
            if (id === socket.id) {
                delete onlineUsers[userId];
                break;
            }
        }
        io.emit('onlineUsers', Object.keys(onlineUsers));
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
