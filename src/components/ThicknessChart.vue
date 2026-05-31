<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { STANDARD_THICKNESS, PANEL_NAMES } from '../../shared/types.js';
import type { Detection } from '../../shared/types.js';

const props = defineProps<{
  detections: Detection[];
  height?: string;
}>();

const chartRef = ref<HTMLDivElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

const COLORS = {
  normal: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  standard: '#6366f1',
};

function getStatus(thickness: number, standard: number): 'normal' | 'warning' | 'danger' {
  const ratio = thickness / standard;
  if (ratio >= 2.0) return 'danger';
  if (ratio >= 1.5) return 'warning';
  return 'normal';
}

function getChartData() {
  const latestMap = new Map<string, Detection>();
  props.detections.forEach(d => {
    const existing = latestMap.get(d.panelName);
    if (!existing || new Date(d.timestamp) > new Date(existing.timestamp)) {
      latestMap.set(d.panelName, d);
    }
  });

  const actualData: number[] = [];
  const standardData: number[] = [];
  const colors: string[] = [];

  PANEL_NAMES.forEach(panel => {
    const detection = latestMap.get(panel);
    const standard = STANDARD_THICKNESS[panel];
    standardData.push(standard);
    
    if (detection) {
      actualData.push(detection.thickness);
      colors.push(COLORS[getStatus(detection.thickness, standard)]);
    } else {
      actualData.push(0);
      colors.push('#94a3b8');
    }
  });

  return { actualData, standardData, colors };
}

function initChart() {
  if (!chartRef.value) return;

  chartInstance = echarts.init(chartRef.value);
  updateChart();

  window.addEventListener('resize', handleResize);
}

function updateChart() {
  if (!chartInstance) return;

  const { actualData, standardData, colors } = getChartData();

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      formatter: (params: unknown) => {
        const p = params as { seriesName: string; name: string; value: number; color: string }[];
        let result = `<strong>${p[0]?.name || ''}</strong><br/>`;
        p.forEach(item => {
          const unit = item.seriesName === '标准值' ? 'μm (标准)' : 'μm';
          result += `<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${item.color};"></span>${item.seriesName}: ${item.value} ${unit}<br/>`;
        });
        return result;
      },
    },
    legend: {
      data: ['实测值', '标准值'],
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: PANEL_NAMES,
      axisLabel: {
        rotate: 30,
        fontSize: 11,
        interval: 0,
      },
    },
    yAxis: {
      type: 'value',
      name: '厚度 (μm)',
      nameTextStyle: {
        fontSize: 12,
      },
    },
    series: [
      {
        name: '标准值',
        type: 'bar',
        data: standardData,
        itemStyle: {
          color: COLORS.standard,
        },
        barWidth: '30%',
        z: 1,
      },
      {
        name: '实测值',
        type: 'bar',
        data: actualData.map((value, index) => ({
          value,
          itemStyle: {
            color: colors[index],
          },
        })),
        barWidth: '30%',
        z: 2,
        animationDuration: 800,
        animationEasing: 'elasticOut',
      },
    ],
    animationDuration: 1000,
  };

  chartInstance.setOption(option, true);
}

function handleResize() {
  chartInstance?.resize();
}

watch(() => props.detections, () => {
  updateChart();
}, { deep: true });

onMounted(() => {
  initChart();
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
});
</script>

<template>
  <div 
    ref="chartRef" 
    :style="{ height: height || '400px', width: '100%' }"
  ></div>
</template>
