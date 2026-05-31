<script setup lang="ts">
import { computed } from 'vue';
import type { RepaintAnalysis } from '../../shared/types.js';
import { STANDARD_THICKNESS, WARNING_THRESHOLD } from '../../shared/types.js';

const props = defineProps<{
  analysis: RepaintAnalysis | null;
  detections: Map<string, { thickness: number }>;
}>();

type PanelColor = string;

function getPanelColor(panelName: string): PanelColor {
  if (!props.analysis?.allPanelStatus) {
    const det = props.detections.get(panelName);
    if (!det || det.thickness <= 0) return '#e2e8f0';
    const standard = STANDARD_THICKNESS[panelName] ?? 110;
    const ratio = det.thickness / standard;
    if (ratio >= 2.0) return '#ef4444';
    if (ratio >= WARNING_THRESHOLD) return '#f59e0b';
    return '#10b981';
  }

  const status = props.analysis.allPanelStatus[panelName];
  if (!status || status.thickness <= 0) return '#e2e8f0';
  if (status.ratio >= 2.0) return '#ef4444';
  if (status.ratio >= WARNING_THRESHOLD) return '#f59e0b';
  return '#10b981';
}

const isLargeAreaRepaint = computed(() => {
  return props.analysis?.isLargeAreaRepaint ?? false;
});

const overallFill = computed(() => {
  return isLargeAreaRepaint.value ? 'rgba(251, 146, 60, 0.15)' : 'transparent';
});

const overallStroke = computed(() => {
  return isLargeAreaRepaint.value ? '#f97316' : 'transparent';
});

const highPanels = computed(() => {
  return props.analysis?.highPanels ?? [];
});
</script>

<template>
  <div class="relative">
    <svg viewBox="0 0 520 780" class="w-full" xmlns="http://www.w3.org/2000/svg">
      <rect
        v-if="isLargeAreaRepaint"
        x="0" y="0" width="520" height="780" rx="24"
        :fill="overallFill"
        :stroke="overallStroke"
        stroke-width="4"
        class="animate-pulse-slow"
      />

      <g transform="translate(260, 390)">
        <g transform="translate(0, -280)">
          <path
            d="M-80,-60 L-70,-90 L-50,-110 L50,-110 L70,-90 L80,-60 L80,50 L60,70 L-60,70 L-80,50 Z"
            :fill="getPanelColor('引擎盖')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="-10" text-anchor="middle" fill="#1e293b" font-size="13" font-weight="600">引擎盖</text>
          <text x="0" y="10" text-anchor="middle" fill="#475569" font-size="10">
            {{ analysis?.allPanelStatus?.['引擎盖']?.thickness || '-' }}μm
          </text>
        </g>

        <g transform="translate(-120, -180)">
          <path
            d="M-30,-70 L0,-80 L20,-60 L30,60 L20,80 L-10,80 L-30,60 Z"
            :fill="getPanelColor('左前翼子板')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="-5" y="5" text-anchor="middle" fill="#1e293b" font-size="10" font-weight="500" transform="rotate(-90, -5, 5)">左前翼子板</text>
        </g>

        <g transform="translate(120, -180)">
          <path
            d="M30,-70 L0,-80 L-20,-60 L-30,60 L-20,80 L10,80 L30,60 Z"
            :fill="getPanelColor('右前翼子板')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="5" y="5" text-anchor="middle" fill="#1e293b" font-size="10" font-weight="500" transform="rotate(90, 5, 5)">右前翼子板</text>
        </g>

        <g transform="translate(0, -80)">
          <rect
            x="-70" y="-50" width="140" height="100" rx="6"
            :fill="getPanelColor('车顶')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="-5" text-anchor="middle" fill="#1e293b" font-size="13" font-weight="600">车顶</text>
          <text x="0" y="15" text-anchor="middle" fill="#475569" font-size="10">
            {{ analysis?.allPanelStatus?.['车顶']?.thickness || '-' }}μm
          </text>
        </g>

        <g transform="translate(-120, -50)">
          <rect
            x="-30" y="-55" width="60" height="110" rx="8"
            :fill="getPanelColor('左前门')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="-10" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="500" transform="rotate(-90, 0, -10)">左前门</text>
        </g>

        <g transform="translate(120, -50)">
          <rect
            x="-30" y="-55" width="60" height="110" rx="8"
            :fill="getPanelColor('右前门')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="-10" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="500" transform="rotate(90, 0, -10)">右前门</text>
        </g>

        <g transform="translate(-120, 80)">
          <rect
            x="-30" y="-55" width="60" height="110" rx="8"
            :fill="getPanelColor('左后门')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="-10" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="500" transform="rotate(-90, 0, -10)">左后门</text>
        </g>

        <g transform="translate(120, 80)">
          <rect
            x="-30" y="-55" width="60" height="110" rx="8"
            :fill="getPanelColor('右后门')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="-10" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="500" transform="rotate(90, 0, -10)">右后门</text>
        </g>

        <g transform="translate(0, 180)">
          <path
            d="M-80,-50 L-60,-70 L60,-70 L80,-50 L80,50 L60,70 L-60,70 L-80,50 Z"
            :fill="getPanelColor('后备箱盖')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="-5" text-anchor="middle" fill="#1e293b" font-size="13" font-weight="600">后备箱盖</text>
          <text x="0" y="15" text-anchor="middle" fill="#475569" font-size="10">
            {{ analysis?.allPanelStatus?.['后备箱盖']?.thickness || '-' }}μm
          </text>
        </g>

        <g transform="translate(0, 290)">
          <path
            d="M-90,-20 L-80,-40 L80,-40 L90,-20 L90,30 L70,50 L-70,50 L-90,30 Z"
            :fill="getPanelColor('后保险杠')"
            stroke="#334155"
            stroke-width="2"
            class="transition-colors duration-500"
          />
          <text x="0" y="10" text-anchor="middle" fill="#1e293b" font-size="12" font-weight="500">后保险杠</text>
        </g>

        <g v-if="isLargeAreaRepaint">
          <line x1="-30" y1="-140" x2="-30" y2="140" stroke="#f97316" stroke-width="3" stroke-dasharray="8,4" opacity="0.8" />
          <text x="-55" y="0" text-anchor="middle" fill="#f97316" font-size="12" font-weight="700" transform="rotate(-90, -55, 0)">A柱</text>

          <line x1="-30" y1="30" x2="-30" y2="160" stroke="#f97316" stroke-width="3" stroke-dasharray="8,4" opacity="0.8" />
          <text x="-55" y="95" text-anchor="middle" fill="#f97316" font-size="12" font-weight="700" transform="rotate(-90, -55, 95)">B柱</text>

          <line x1="30" y1="-140" x2="30" y2="140" stroke="#f97316" stroke-width="3" stroke-dasharray="8,4" opacity="0.8" />
          <text x="55" y="0" text-anchor="middle" fill="#f97316" font-size="12" font-weight="700" transform="rotate(90, 55, 0)">A柱</text>

          <line x1="30" y1="30" x2="30" y2="160" stroke="#f97316" stroke-width="3" stroke-dasharray="8,4" opacity="0.8" />
          <text x="55" y="95" text-anchor="middle" fill="#f97316" font-size="12" font-weight="700" transform="rotate(90, 55, 95)">B柱</text>
        </g>
      </g>
    </svg>

    <div v-if="isLargeAreaRepaint" class="mt-3 p-4 bg-orange-50 border-2 border-orange-400 rounded-xl animate-pulse-slow">
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
          <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div>
          <h4 class="font-bold text-orange-800">全车大面积翻新喷漆警告</h4>
          <p class="text-orange-700 text-sm mt-1">{{ analysis?.message }}</p>
          <div class="mt-2 flex flex-wrap gap-1">
            <span 
              v-for="panel in highPanels" 
              :key="panel"
              class="px-2 py-0.5 bg-orange-200 text-orange-800 text-xs rounded-full font-medium"
            >
              {{ panel }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-3 flex items-center gap-4 text-xs text-gray-500">
      <div class="flex items-center gap-1.5">
        <div class="w-3 h-3 rounded-sm bg-[#e2e8f0] border border-gray-300"></div>
        <span>未检测</span>
      </div>
      <div class="flex items-center gap-1.5">
        <div class="w-3 h-3 rounded-sm bg-[#10b981]"></div>
        <span>正常</span>
      </div>
      <div class="flex items-center gap-1.5">
        <div class="w-3 h-3 rounded-sm bg-[#f59e0b]"></div>
        <span>偏高</span>
      </div>
      <div class="flex items-center gap-1.5">
        <div class="w-3 h-3 rounded-sm bg-[#ef4444]"></div>
        <span>严重偏高</span>
      </div>
      <div class="flex items-center gap-1.5">
        <div class="w-3 h-3 rounded-sm border-2 border-[#f97316] bg-orange-100"></div>
        <span>大面积翻新</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-pulse-slow {
  animation: pulse-slow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse-slow {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}
</style>
