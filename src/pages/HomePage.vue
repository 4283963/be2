<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Car, AlertTriangle, BarChart3, Calendar, Play } from 'lucide-vue-next';
import { vehicleApi, detectionApi } from '@/lib/api';
import { useDetectionStore } from '@/stores/detection';
import type { Vehicle } from '../../shared/types.js';

const router = useRouter();
const store = useDetectionStore();
const showCreateModal = ref(false);
const loading = ref(false);
const todayCount = ref(0);
const alertCount = ref(0);

const newVehicle = ref({
  vin: '',
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  color: '',
});

async function loadData() {
  try {
    const vehicles = await vehicleApi.getAll();
    store.setVehicles(vehicles);
    
    const alerts = await detectionApi.getAlerts();
    alertCount.value = alerts.length;
    
    const today = new Date().toDateString();
    todayCount.value = vehicles.filter(v => 
      new Date(v.createdAt).toDateString() === today
    ).length;
  } catch (e) {
    console.error('Failed to load data:', e);
  }
}

async function createVehicle() {
  if (!newVehicle.value.vin || !newVehicle.value.brand || !newVehicle.value.model) {
    return;
  }
  
  loading.value = true;
  try {
    const vehicle = await vehicleApi.create(newVehicle.value);
    showCreateModal.value = false;
    newVehicle.value = { vin: '', brand: '', model: '', year: new Date().getFullYear(), color: '' };
    await loadData();
    router.push(`/detection/${vehicle.id}`);
  } catch (e) {
    console.error('Failed to create vehicle:', e);
  } finally {
    loading.value = false;
  }
}

function startDetection(vehicle: Vehicle) {
  router.push(`/detection/${vehicle.id}`);
}

function viewReport(vehicle: Vehicle) {
  router.push(`/report/${vehicle.id}`);
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">检测工作台</h1>
        <p class="text-gray-500 mt-1">欢迎使用二手车漆面检测系统</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="flex items-center gap-2 px-5 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-all hover:shadow-lg hover:shadow-blue-500/30"
      >
        <Plus class="w-5 h-5" />
        新建检测
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-blue-100 text-sm">今日检测</p>
            <p class="text-4xl font-bold mt-2">{{ todayCount }}</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <Calendar class="w-7 h-7" />
          </div>
        </div>
      </div>

      <div class="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-xl">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-red-100 text-sm">异常警报</p>
            <p class="text-4xl font-bold mt-2">{{ alertCount }}</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <AlertTriangle class="w-7 h-7" />
          </div>
        </div>
      </div>

      <div class="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-emerald-100 text-sm">车辆总数</p>
            <p class="text-4xl font-bold mt-2">{{ store.vehicles.length }}</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <Car class="w-7 h-7" />
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-6 border-b border-gray-100">
        <h2 class="text-lg font-semibold text-gray-900">车辆列表</h2>
      </div>
      
      <div v-if="store.vehicles.length === 0" class="p-12 text-center">
        <Car class="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p class="text-gray-500">暂无检测车辆</p>
        <p class="text-gray-400 text-sm mt-1">点击右上角"新建检测"开始</p>
      </div>

      <div v-else class="divide-y divide-gray-50">
        <div
          v-for="vehicle in store.vehicles"
          :key="vehicle.id"
          class="p-4 hover:bg-gray-50 transition-colors"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <Car class="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 class="font-semibold text-gray-900">
                  {{ vehicle.brand }} {{ vehicle.model }}
                </h3>
                <p class="text-sm text-gray-500">
                  {{ vehicle.year }}年 · VIN: {{ vehicle.vin }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button
                @click="viewReport(vehicle)"
                class="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <BarChart3 class="w-5 h-5" />
              </button>
              <button
                @click="startDetection(vehicle)"
                class="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                <Play class="w-4 h-4" />
                开始检测
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/50" @click="showCreateModal = false"></div>
          
          <div class="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div class="p-6 border-b border-gray-100">
              <h3 class="text-xl font-bold text-gray-900">新建车辆检测</h3>
              <p class="text-gray-500 text-sm mt-1">请输入车辆基本信息</p>
            </div>
            
            <div class="p-6 space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">车架号 (VIN)</label>
                <input
                  v-model="newVehicle.vin"
                  type="text"
                  placeholder="输入17位车架号"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">品牌</label>
                  <input
                    v-model="newVehicle.brand"
                    type="text"
                    placeholder="如：奔驰"
                    class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">型号</label>
                  <input
                    v-model="newVehicle.model"
                    type="text"
                    placeholder="如：E300L"
                    class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">年份</label>
                  <input
                    v-model.number="newVehicle.year"
                    type="number"
                    class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">颜色</label>
                  <input
                    v-model="newVehicle.color"
                    type="text"
                    placeholder="如：黑色"
                    class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            
            <div class="p-6 bg-gray-50 flex justify-end gap-3">
              <button
                @click="showCreateModal = false"
                class="px-6 py-3 text-gray-600 hover:bg-gray-200 rounded-xl font-medium transition-colors"
              >
                取消
              </button>
              <button
                @click="createVehicle"
                :disabled="loading"
                class="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {{ loading ? '创建中...' : '创建并开始检测' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from > div:last-child,
.modal-leave-to > div:last-child {
  transform: scale(0.9) translateY(20px);
}
</style>
