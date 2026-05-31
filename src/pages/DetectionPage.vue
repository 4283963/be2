<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Play, Pause, Bluetooth, RefreshCw } from 'lucide-vue-next';
import ThicknessChart from '@/components/ThicknessChart.vue';
import AlertModal from '@/components/AlertModal.vue';
import VehicleSkeleton from '@/components/VehicleSkeleton.vue';
import { vehicleApi, detectionApi } from '@/lib/api';
import { useSocket } from '@/composables/useSocket';
import { useDetectionStore } from '@/stores/detection';
import { PANEL_NAMES, STANDARD_THICKNESS } from '../../shared/types.js';
import type { Vehicle, Alert as AlertType } from '../../shared/types.js';

const route = useRoute();
const router = useRouter();
const store = useDetectionStore();
const { sendDetection } = useSocket();

const vehicle = ref<Vehicle | null>(null);
const selectedPanel = ref(PANEL_NAMES[0]);
const isSimulating = ref(false);
const simulationInterval = ref<number | null>(null);
const showAlertModal = ref(false);
const currentAlert = ref<AlertType | null>(null);
const currentThickness = ref(0);

async function loadVehicleData() {
  const vehicleId = Number(route.params.id);
  try {
    const v = await vehicleApi.getById(vehicleId);
    vehicle.value = v;
    
    const detections = await detectionApi.getByVehicle(vehicleId);
    store.setDetections(detections);
    
    const alerts = await detectionApi.getAlerts(vehicleId);
    store.setAlerts(alerts);

    try {
      const analysis = await detectionApi.getRepaintAnalysis(vehicleId);
      store.setRepaintAnalysis(analysis);
    } catch (_) {
      store.setRepaintAnalysis(null);
    }
  } catch (e) {
    console.error('Failed to load data:', e);
  }
}

function simulateDetection() {
  if (!vehicle.value) return;
  
  const standard = STANDARD_THICKNESS[selectedPanel.value];
  const random = Math.random();
  
  let thickness: number;
  if (random < 0.3) {
    thickness = standard + Math.random() * 30 - 15;
  } else if (random < 0.65) {
    thickness = standard * 1.6 + Math.random() * 30;
  } else {
    thickness = standard * 2.5 + Math.random() * 100;
  }
  
  thickness = Math.round(thickness);
  currentThickness.value = thickness;
  
  sendDetection({
    vehicleId: vehicle.value.id,
    panelName: selectedPanel.value,
    thickness,
  });
}

function startSimulation() {
  if (isSimulating.value) return;
  
  isSimulating.value = true;
  let panelIndex = 0;
  
  simulationInterval.value = window.setInterval(() => {
    if (panelIndex >= PANEL_NAMES.length) {
      stopSimulation();
      return;
    }
    
    selectedPanel.value = PANEL_NAMES[panelIndex];
    simulateDetection();
    panelIndex++;
  }, 1500);
}

function stopSimulation() {
  isSimulating.value = false;
  if (simulationInterval.value) {
    clearInterval(simulationInterval.value);
    simulationInterval.value = null;
  }
}

function manualDetect() {
  simulateDetection();
}

watch(() => store.alerts, (newAlerts, oldAlerts) => {
  if (newAlerts.length > oldAlerts.length) {
    currentAlert.value = newAlerts[0];
    showAlertModal.value = true;
  }
}, { deep: true });

const completedPanels = computed(() => {
  const panels = new Set<string>();
  store.detections.forEach(d => panels.add(d.panelName));
  return panels.size;
});

onMounted(() => {
  loadVehicleData();
});
</script>

<template>
  <div class="p-8">
    <div class="flex items-center gap-4 mb-8">
      <button
        @click="router.push('/')"
        class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <ArrowLeft class="w-6 h-6 text-gray-600" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-gray-900">
          {{ vehicle ? `${vehicle.brand} ${vehicle.model}` : '加载中...' }}
        </h1>
        <p class="text-gray-500 text-sm">
          漆面厚度检测 · 已完成 {{ completedPanels }}/{{ PANEL_NAMES.length }} 个部位
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-gray-900">漆面厚度检测</h2>
            <div class="flex items-center gap-2">
              <span 
                class="flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                :class="store.isConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                <Bluetooth class="w-4 h-4" />
                {{ store.isConnected ? '设备已连接' : '设备未连接' }}
              </span>
            </div>
          </div>
          
          <ThicknessChart :detections="store.detections" height="350px" />
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">检测部位</h2>
          <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
            <button
              v-for="panel in PANEL_NAMES"
              :key="panel"
              @click="selectedPanel = panel"
              class="p-3 rounded-xl border-2 transition-all text-center"
              :class="{
                'border-blue-500 bg-blue-50': selectedPanel === panel,
                'border-gray-200 hover:border-gray-300': selectedPanel !== panel,
                'bg-green-50 border-green-200': store.latestDetections.has(panel) && selectedPanel !== panel,
              }"
            >
              <p class="text-sm font-medium text-gray-900">{{ panel }}</p>
              <p class="text-xs text-gray-500 mt-1">
                {{ store.latestDetections.get(panel)?.thickness || '-' }} μm
              </p>
            </button>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
             :class="{ 'ring-2 ring-orange-400 bg-orange-50/30': store.repaintAnalysis?.isLargeAreaRepaint }">
          <h2 class="text-lg font-semibold text-gray-900 mb-2">车辆骨架图</h2>
          <VehicleSkeleton
            :analysis="store.repaintAnalysis"
            :detections="store.latestDetections"
          />
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">检测控制</h2>
          
          <div class="mb-6 text-center">
            <p class="text-sm text-gray-500 mb-2">当前检测部位</p>
            <p class="text-xl font-bold text-gray-900">{{ selectedPanel }}</p>
            <p class="text-sm text-gray-500 mt-1">
              标准值: {{ STANDARD_THICKNESS[selectedPanel] }} μm
            </p>
          </div>
          
          <div 
            class="bg-gray-100 rounded-2xl p-8 text-center mb-6"
            :class="{
              'animate-pulse bg-red-100': isSimulating,
            }"
          >
            <p class="text-sm text-gray-500 mb-2">实测值</p>
            <p 
              class="text-5xl font-bold"
              :class="{
                'text-green-600': currentThickness > 0 && currentThickness < STANDARD_THICKNESS[selectedPanel] * 1.5,
                'text-orange-600': currentThickness >= STANDARD_THICKNESS[selectedPanel] * 1.5 && currentThickness < STANDARD_THICKNESS[selectedPanel] * 2,
                'text-red-600': currentThickness >= STANDARD_THICKNESS[selectedPanel] * 2,
                'text-gray-400': currentThickness === 0,
              }"
            >
              {{ currentThickness || '--' }}
            </p>
            <p class="text-lg text-gray-500 mt-1">μm</p>
          </div>
          
          <div class="space-y-3">
            <button
              v-if="!isSimulating"
              @click="startSimulation"
              class="w-full flex items-center justify-center gap-2 py-4 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 transition-all hover:shadow-lg hover:shadow-blue-500/30"
            >
              <Play class="w-5 h-5" />
              自动检测全车
            </button>
            <button
              v-else
              @click="stopSimulation"
              class="w-full flex items-center justify-center gap-2 py-4 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-all"
            >
              <Pause class="w-5 h-5" />
              停止检测
            </button>
            
            <button
              @click="manualDetect"
              :disabled="isSimulating"
              class="w-full flex items-center justify-center gap-2 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all disabled:opacity-50"
            >
              <RefreshCw class="w-5 h-5" />
              手动单点检测
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-900">报警记录</h2>
            <span 
              v-if="store.alerts.length > 0"
              class="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full"
            >
              {{ store.alerts.length }}
            </span>
          </div>
          
          <div v-if="store.alerts.length === 0" class="text-center py-8">
            <p class="text-gray-400">暂无报警记录</p>
          </div>
          
          <div v-else class="space-y-3 max-h-64 overflow-auto">
            <div
              v-for="alert in store.alerts.slice(0, 5)"
              :key="alert.id"
              class="p-3 rounded-xl border"
              :class="{
                'bg-red-50 border-red-200': alert.level === 'danger',
                'bg-orange-50 border-orange-200': alert.level === 'warning',
              }"
            >
              <div class="flex items-center justify-between">
                <span 
                  class="text-sm font-medium"
                  :class="{
                    'text-red-700': alert.level === 'danger',
                    'text-orange-700': alert.level === 'warning',
                  }"
                >
                  {{ alert.panelName }}
                </span>
                <span 
                  class="text-xs px-2 py-0.5 rounded-full"
                  :class="{
                    'bg-red-200 text-red-800': alert.level === 'danger',
                    'bg-orange-200 text-orange-800': alert.level === 'warning',
                  }"
                >
                  {{ alert.level === 'danger' ? '严重' : '警告' }}
                </span>
              </div>
              <p class="text-sm text-gray-600 mt-1">
                {{ alert.thickness }} μm / 阈值 {{ alert.threshold }} μm
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AlertModal
      :alert="currentAlert"
      :visible="showAlertModal"
      @close="showAlertModal = false"
    />
  </div>
</template>
