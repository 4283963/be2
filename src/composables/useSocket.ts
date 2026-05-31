import { ref, onUnmounted } from 'vue';
import { io, type Socket } from 'socket.io-client';
import type { Detection, Alert, DetectionData, RepaintAnalysis } from '../../shared/types.js';
import { useDetectionStore } from '@/stores/detection';

export function useSocket() {
  const socket = ref<Socket | null>(null);
  const store = useDetectionStore();

  function connect() {
    if (socket.value?.connected) return;

    socket.value = io('http://localhost:3001', {
      transports: ['websocket', 'polling'],
    });

    socket.value.on('connect', () => {
      console.log('WebSocket connected');
      store.setConnected(true);
    });

    socket.value.on('disconnect', () => {
      console.log('WebSocket disconnected');
      store.setConnected(false);
    });

    socket.value.on('detection:update', (detection: Detection) => {
      store.addDetection(detection);
    });

    socket.value.on('detection:alert', (alert: Alert) => {
      store.addAlert(alert);
      playAlertSound();
    });

    socket.value.on('repaint:analysis', (analysis: RepaintAnalysis) => {
      store.setRepaintAnalysis(analysis);
    });

    socket.value.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });
  }

  function disconnect() {
    if (socket.value) {
      socket.value.disconnect();
      socket.value = null;
    }
  }

  function sendDetection(data: DetectionData) {
    if (socket.value?.connected) {
      socket.value.emit('detection:data', data);
    }
  }

  function playAlertSound() {
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.log('Audio not supported');
    }
  }

  onUnmounted(() => {
    disconnect();
  });

  return {
    socket,
    connect,
    disconnect,
    sendDetection,
  };
}
