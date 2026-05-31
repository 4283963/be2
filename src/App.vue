<script setup lang="ts">
import Sidebar from '@/components/Sidebar.vue';
import { useSocket } from '@/composables/useSocket';
import { onMounted } from 'vue';
import { detectionApi } from '@/lib/api';
import { useDetectionStore } from '@/stores/detection';

const { connect } = useSocket();
const store = useDetectionStore();

onMounted(async () => {
  connect();
  try {
    const alerts = await detectionApi.getAlerts();
    store.setAlerts(alerts);
  } catch (e) {
    console.log('Failed to load alerts');
  }
});
</script>

<template>
  <div class="flex h-screen bg-gray-50">
    <Sidebar />
    <main class="flex-1 overflow-auto">
      <router-view />
    </main>
  </div>
</template>