import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

import authRouter from './routes/auth';
import jobsRouter from './routes/jobs';
import customersRouter from './routes/customers';
import quotationsRouter from './routes/quotations';
import invoicesRouter from './routes/invoices';
import materialsRouter from './routes/materials';
import machinesRouter from './routes/machines';
import staffRouter from './routes/staff';
import dispatchRouter from './routes/dispatch';
import reportsRouter from './routes/reports';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow LAN connections
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Socket.io injection middleware
app.use((req, res, next) => {
  (req as any).io = io;
  next();
});

// Basic check
app.get('/', (req, res) => {
  res.json({ status: "PRESSDESK ERP API Running" });
});

// Register routes
app.use('/api/auth', authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/customers', customersRouter);
app.use('/api/quotations', quotationsRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/materials', materialsRouter);
app.use('/api/machines', machinesRouter);
app.use('/api/staff', staffRouter);
app.use('/api/dispatch', dispatchRouter);
app.use('/api/reports', reportsRouter);

// Socket.io connection logging
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
