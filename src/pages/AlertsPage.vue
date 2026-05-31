<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { AlertTriangle, ArrowRight, Clock } from 'lucide-vue-next';
import { detectionApi, vehicleApi } from '@/lib/api';
import { useDetectionStore } from '@/stores/detection';
import type { Alert, Vehicle } from '../../shared/types.js';

const router = useRouter();
const store = useDetectionStore();
const loading = ref(false);
const vehicleMap = ref<Map<number, Vehicle>>(new Map());

async function loadData() {
  loading.value = true;
  try {
    const alerts = await detectionApi.getAlerts();
    store.setAlerts(alerts);
    
    const vehicles = await vehicleApi.getAll();
    const map = new Map<number, Vehicle>();
    vehicles.forEach(v => map.set(v.id, v));
    vehicleMap.value = map;
  } catch (e) {
    console.error('Failed to load data:', e);
  } finally {
    loading.value = false;
  }
}

function viewReport(vehicleId: number) {
  router.push(`/report/${vehicleId}`);
}

function formatTime(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleString();
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">报警中心</h1>
        <p class="text-gray-500 mt-1">疑似钣金修复异常事件记录</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-xl">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-red-100 text-sm">严重异常</p>
            <p class="text-4xl font-bold mt-2">
              {{ store.alerts.filter(a => a.level === 'danger').length }}
            </p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <AlertTriangle class="w-7 h-7" />
          </div>
        </div>
      </div>

      <div class="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-xl">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-orange-100 text-sm">警告</p>
            <p class="text-4xl font-bold mt-2">
              {{ store.alerts.filter(a => a.level === 'warning').length }}
            </p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <AlertTriangle class="w-7 h-7" />
          </div>
        </div>
      </div>

      <div class="bg-gradient-to-br from-gray-500 to-gray-600 rounded-2xl p-6 text-white shadow-xl">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-100 text-sm">异常总数</p>
            <p class="text-4xl font-bold mt-2">{{ store.alerts.length }}</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <Clock class="w-7 h-7" />
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-6 border-b border-gray-100">
        <h2 class="text-lg font-semibold text-gray-900">异常事件列表</h2>
      </div>
      
      <div v-if="loading" class="p-12 text-center">
        <p class="text-gray-500">加载中...</p>
      </div>
      
      <div v-else-if="store.alerts.length === 0" class="p-12 text-center">
        <AlertTriangle class="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p class="text-gray-500">暂无异常记录</p>
        <p class="text-gray-400 text-sm mt-1">所有检测数据均在正常范围内</p>
      </div>

      <div v-else class="divide-y divide-gray-50">
        <div
          v-for="alert in store.alerts"
          :key="alert.id"
          class="p-4 hover:bg-gray-50 transition-colors"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div 
                class="w-12 h-12 rounded-xl flex items-center justify-center"
                :class="{
                  'bg-red-100': alert.level === 'danger',
                  'bg-orange-100': alert.level === 'warning',
                }"
              >
                <AlertTriangle 
                  class="w-6 h-6"
                  :class="{
                    'text-red-600': alert.level === 'danger',
                    'text-orange-600': alert.level === 'warning',
                  }"
                />
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="font-semibold text-gray-900">
                    {{ alert.panelName }}
                  </h3>
                  <span 
                    class="text-xs px-2 py-0.5 rounded-full"
                    :class="{
                      'bg-red-100 text-red-700': alert.level === 'danger',
                      'bg-orange-100 text-orange-700': alert.level === 'warning',
                    }"
                  >
                    {{ alert.level === 'danger' ? '严重异常' : '警告' }}
                  </span>
                </div>
                <p class="text-sm text-gray-500 mt-1">
                  实测: {{ alert.thickness }} μm / 阈值: {{ alert.threshold }} μm
                </p>
                <p class="text-xs text-gray-400 mt-1">
                  {{ vehicleMap.get(alert.vehicleId)?.brand }} {{ vehicleMap.get(alert.vehicleId)?.model }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-4">
              <span class="text-sm text-gray-500">
                {{ formatTime(alert.createdAt) }}
              </span>
              <button
                @click="viewReport(alert.vehicleId)"
                class="flex items-center gap-1 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                查看报告
                <ArrowRight class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
