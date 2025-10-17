import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { registerRoutes } from './routes/http.js';
import { initSockets } from './sockets.js';

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(helmet());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 60_000, max: 300 });
app.use(limiter);

registerRoutes(app);

const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: { origin: true, credentials: true }
});

initSockets(io);

const PORT = Number(process.env.PORT || 4000);
httpServer.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
