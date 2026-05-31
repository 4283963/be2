<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Home, Gauge, FileText, AlertTriangle, Car } from 'lucide-vue-next';
import { useDetectionStore } from '@/stores/detection';

const route = useRoute();
const router = useRouter();
const store = useDetectionStore();

const menuItems = [
  { path: '/', name: '首页', icon: Home },
  { path: '/alerts', name: '报警中心', icon: AlertTriangle, badge: computed(() => store.abnormalCount) },
];

function navigate(path: string) {
  router.push(path);
}
</script>

<template>
  <div class="h-full w-64 bg-gradient-to-b from-slate-800 to-slate-900 text-white flex flex-col">
    <div class="p-6 border-b border-slate-700">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
          <Car class="w-6 h-6" />
        </div>
        <div>
          <h1 class="font-bold text-lg">漆面检测系统</h1>
          <p class="text-xs text-slate-400">二手车评估助手</p>
        </div>
      </div>
    </div>
    
    <nav class="flex-1 p-4 space-y-2">
      <div 
        v-for="item in menuItems" 
        :key="item.path"
        @click="navigate(item.path)"
        class="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200"
        :class="{
          'bg-blue-500 shadow-lg shadow-blue-500/30': route.path === item.path,
          'hover:bg-slate-700/50': route.path !== item.path,
        }"
      >
        <component :is="item.icon" class="w-5 h-5" />
        <span class="font-medium">{{ item.name }}</span>
        <span 
          v-if="item.badge && item.badge?.value > 0"
          class="ml-auto px-2 py-0.5 text-xs font-bold bg-red-500 rounded-full"
        >
          {{ item.badge?.value }}
        </span>
      </div>
    </nav>
    
    <div class="p-4 border-t border-slate-700">
      <div class="flex items-center gap-3 px-4 py-3 bg-slate-700/50 rounded-xl">
        <div 
          class="w-3 h-3 rounded-full"
          :class="store.isConnected ? 'bg-green-400' : 'bg-red-400'"
        ></div>
        <span class="text-sm">
          {{ store.isConnected ? '设备已连接' : '设备未连接' }}
        </span>
      </div>
    </div>
  </div>
</template>
