import { Server } from 'socket.io';
import http from 'http';
import app from './app.js';
import * as detectionService from './services/detectionService.js';
import type { DetectionData } from '../shared/types.js';

/**
 * start server with port
 */
const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('detection:data', async (data: DetectionData) => {
    try {
      const safeData: DetectionData = {
        vehicleId: data?.vehicleId ?? 0,
        panelName: data?.panelName ?? '未知部位',
        thickness: data?.thickness ?? 0,
      };
      
      const result = await detectionService.addDetection(safeData);
      socket.emit('detection:update', result.detection);
      
      if (result.alert) {
        io.emit('detection:alert', result.alert);
      }
      
      const repaintAnalysis = await detectionService.analyzeLargeAreaRepaint(safeData.vehicleId);
      io.emit('repaint:analysis', repaintAnalysis);
    } catch (error) {
      console.error('Detection error:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server ready on port ${PORT}`);
});

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export { io };
export default app;