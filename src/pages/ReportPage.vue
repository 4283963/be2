<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Download, Calendar, Car } from 'lucide-vue-next';
import ThicknessChart from '@/components/ThicknessChart.vue';
import { vehicleApi, detectionApi } from '@/lib/api';
import { useDetectionStore } from '@/stores/detection';
import { PANEL_NAMES, STANDARD_THICKNESS } from '../../shared/types.js';
import type { Vehicle } from '../../shared/types.js';

const route = useRoute();
const router = useRouter();
const store = useDetectionStore();

const vehicle = ref<Vehicle | null>(null);

async function loadData() {
  const vehicleId = Number(route.params.id);
  try {
    const v = await vehicleApi.getById(vehicleId);
    vehicle.value = v;
    
    const detections = await detectionApi.getByVehicle(vehicleId);
    store.setDetections(detections);
  } catch (e) {
    console.error('Failed to load data:', e);
  }
}

const reportData = computed(() => {
  return PANEL_NAMES.map(panel => {
    const detection = store.latestDetections.get(panel);
    const standard = STANDARD_THICKNESS[panel];
    const thickness = detection?.thickness || 0;
    const ratio = thickness / standard;
    
    let status: 'normal' | 'warning' | 'danger' | 'pending' = 'pending';
    if (thickness > 0) {
      if (ratio >= 2.0) status = 'danger';
      else if (ratio >= 1.5) status = 'warning';
      else status = 'normal';
    }
    
    return {
      panel,
      standard,
      thickness,
      ratio,
      status,
    };
  });
});

const abnormalCount = computed(() => {
  return reportData.value.filter(d => d.status === 'warning' || d.status === 'danger').length;
});

function exportReport() {
  const data = {
    vehicle: vehicle.value,
    detections: store.detections,
    report: reportData.value,
    exportedAt: new Date().toISOString(),
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `检测报告_${vehicle.value?.vin || 'unknown'}_${new Date().toLocaleDateString()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-8">
      <div class="flex items-center gap-4">
        <button
          @click="router.push('/')"
          class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft class="w-6 h-6 text-gray-600" />
        </button>
        <div>
          <h1 class="text-2xl font-bold text-gray-900">
            {{ vehicle ? `${vehicle.brand} ${vehicle.model} 检测报告` : '加载中...' }}
          </h1>
          <p class="text-gray-500 text-sm flex items-center gap-2 mt-1">
            <Calendar class="w-4 h-4" />
            生成时间: {{ new Date().toLocaleString() }}
          </p>
        </div>
      </div>
      
      <button
        @click="exportReport"
        class="flex items-center gap-2 px-5 py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition-all hover:shadow-lg hover:shadow-emerald-500/30"
      >
        <Download class="w-5 h-5" />
        导出报告
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500">车架号</p>
        <p class="font-semibold text-gray-900 mt-1">{{ vehicle?.vin || '-' }}</p>
      </div>
      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500">品牌型号</p>
        <p class="font-semibold text-gray-900 mt-1">{{ vehicle ? `${vehicle.brand} ${vehicle.model}` : '-' }}</p>
      </div>
      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500">年款颜色</p>
        <p class="font-semibold text-gray-900 mt-1">{{ vehicle ? `${vehicle.year}年 ${vehicle.color}` : '-' }}</p>
      </div>
      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
           :class="{ 'border-red-200 bg-red-50': abnormalCount > 0 }">
        <p class="text-sm text-gray-500">异常部位</p>
        <p 
          class="font-semibold mt-1"
          :class="abnormalCount > 0 ? 'text-red-600' : 'text-gray-900'"
        >
          {{ abnormalCount }} 处
        </p>
      </div>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">漆面厚度对比图</h2>
      <ThicknessChart :detections="store.detections" height="300px" />
    </div>

    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-6 border-b border-gray-100">
        <h2 class="text-lg font-semibold text-gray-900">详细数据</h2>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="bg-gray-50">
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-600">检测部位</th>
              <th class="px-6 py-4 text-right text-sm font-semibold text-gray-600">标准值 (μm)</th>
              <th class="px-6 py-4 text-right text-sm font-semibold text-gray-600">实测值 (μm)</th>
              <th class="px-6 py-4 text-right text-sm font-semibold text-gray-600">偏差比例</th>
              <th class="px-6 py-4 text-center text-sm font-semibold text-gray-600">状态</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="item in reportData" :key="item.panel" class="hover:bg-gray-50">
              <td class="px-6 py-4 font-medium text-gray-900">{{ item.panel }}</td>
              <td class="px-6 py-4 text-right text-gray-600">{{ item.standard }}</td>
              <td class="px-6 py-4 text-right font-semibold"
                  :class="{
                    'text-gray-400': item.thickness === 0,
                    'text-green-600': item.status === 'normal',
                    'text-orange-600': item.status === 'warning',
                    'text-red-600': item.status === 'danger',
                  }">
                {{ item.thickness || '-' }}
              </td>
              <td class="px-6 py-4 text-right text-gray-600">
                {{ item.thickness > 0 ? `${(item.ratio * 100).toFixed(1)}%` : '-' }}
              </td>
              <td class="px-6 py-4 text-center">
                <span 
                  v-if="item.status === 'pending'"
                  class="inline-flex px-3 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full"
                >
                  未检测
                </span>
                <span 
                  v-else-if="item.status === 'normal'"
                  class="inline-flex px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full"
                >
                  正常
                </span>
                <span 
                  v-else-if="item.status === 'warning'"
                  class="inline-flex px-3 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full"
                >
                  警告
                </span>
                <span 
                  v-else
                  class="inline-flex px-3 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full"
                >
                  异常
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="abnormalCount > 0" class="mt-6 p-6 bg-red-50 rounded-2xl border border-red-200">
      <h3 class="font-semibold text-red-800 mb-2">检测结论</h3>
      <p class="text-red-700">
        该车检测发现 <strong>{{ abnormalCount }}</strong> 处漆面厚度异常，
        其中 <strong>{{ reportData.filter(d => d.status === 'danger').length }}</strong> 处严重超出新车标准值，
        疑似存在钣金修复或重新刮涂原子灰情况，建议进一步检查确认。
      </p>
    </div>
  </div>
</template>
