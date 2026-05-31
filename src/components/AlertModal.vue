<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { AlertTriangle, X } from 'lucide-vue-next';
import type { Alert } from '../../shared/types.js';

const props = defineProps<{
  alert: Alert | null;
  visible: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const isVisible = ref(false);

watch(() => props.visible, (val) => {
  isVisible.value = val;
}, { immediate: true });

function handleClose() {
  isVisible.value = false;
  emit('close');
}

const alertLevel = computed(() => {
  if (!props.alert) return '';
  return props.alert.level === 'danger' ? 'danger' : 'warning';
});

const alertTitle = computed(() => {
  if (!props.alert) return '';
  return props.alert.level === 'danger' ? '严重异常 - 疑似钣金修复' : '警告 - 漆面厚度异常';
});
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div 
        v-if="isVisible && alert" 
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/50" @click="handleClose"></div>
        
        <div 
          class="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-pulse-border"
          :class="{
            'ring-4 ring-red-500': alertLevel === 'danger',
            'ring-4 ring-orange-500': alertLevel === 'warning',
          }"
        >
          <div 
            class="p-6"
            :class="{
              'bg-gradient-to-r from-red-500 to-red-600': alertLevel === 'danger',
              'bg-gradient-to-r from-orange-500 to-orange-600': alertLevel === 'warning',
            }"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <AlertTriangle class="w-8 h-8 text-white" />
                <h3 class="text-xl font-bold text-white">{{ alertTitle }}</h3>
              </div>
              <button 
                @click="handleClose"
                class="p-2 rounded-full hover:bg-white/20 transition-colors"
              >
                <X class="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
          
          <div class="p-6">
            <div class="space-y-4">
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-gray-600">检测部位</span>
                <span class="font-semibold text-gray-900">{{ alert.panelName }}</span>
              </div>
              
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-gray-600">实测厚度</span>
                <span 
                  class="font-bold text-lg"
                  :class="{
                    'text-red-600': alertLevel === 'danger',
                    'text-orange-600': alertLevel === 'warning',
                  }"
                >
                  {{ alert.thickness }} μm
                </span>
              </div>
              
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-gray-600">报警阈值</span>
                <span class="font-semibold text-gray-900">{{ alert.threshold }} μm</span>
              </div>
              
              <div class="flex justify-between items-center py-2">
                <span class="text-gray-600">超出比例</span>
                <span 
                  class="font-bold"
                  :class="{
                    'text-red-600': alertLevel === 'danger',
                    'text-orange-600': alertLevel === 'warning',
                  }"
                >
                  {{ ((alert.thickness / (alert.threshold / 2)) * 100).toFixed(1) }}%
                </span>
              </div>
            </div>
            
            <div 
              v-if="alertLevel === 'danger'"
              class="mt-6 p-4 bg-red-50 rounded-lg border border-red-200"
            >
              <p class="text-red-700 text-sm">
                <strong>注意：</strong>该部位漆面厚度远超新车标准，疑似存在钣金修复或重新刮涂原子灰，请重点检查！
              </p>
            </div>
            
            <button
              @click="handleClose"
              class="mt-6 w-full py-3 px-4 rounded-lg font-semibold text-white transition-all hover:shadow-lg"
              :class="{
                'bg-red-500 hover:bg-red-600': alertLevel === 'danger',
                'bg-orange-500 hover:bg-orange-600': alertLevel === 'warning',
              }"
            >
              确认
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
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

@keyframes pulse-border {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
  }
}

.animate-pulse-border {
  animation: pulse-border 1.5s infinite;
}
</style>
