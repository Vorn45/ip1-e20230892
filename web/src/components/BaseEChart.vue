<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { LabelLayout } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsCoreOption } from 'echarts/core';

echarts.use([
  PieChart,
  LineChart,
  BarChart,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  LabelLayout,
  CanvasRenderer
]);

const props = withDefaults(
  defineProps<{
    option: EChartsCoreOption;
    height?: string;
  }>(),
  {
    height: '280px'
  }
);

const containerRef = ref<HTMLElement | null>(null);
const chartInstance = shallowRef<ReturnType<typeof echarts.init> | null>(null);
let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  if (!containerRef.value) return;

  const instance = echarts.init(containerRef.value);
  chartInstance.value = instance;
  instance.setOption(props.option, true);

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      chartInstance.value?.resize();
    });
    resizeObserver.observe(containerRef.value);
  }
});

watch(
  () => props.option,
  (val) => {
    chartInstance.value?.setOption(val, true);
  },
  { deep: true }
);

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  chartInstance.value?.dispose();
  chartInstance.value = null;
});
</script>

<template>
  <div ref="containerRef" class="base-echart" :style="{ height }" />
</template>

<style scoped>
.base-echart {
  width: 100%;
  min-width: 0;
}
</style>
