<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import type { EChartsCoreOption } from 'echarts/core';
import type { TaskStatus } from '../../../types';
import { useTaskStore } from '../../../stores/taskStore';
import { useProjectStore } from '../../../stores/projectStore';
import { useLangStore } from '../../../stores/langStore';
import BaseEChart from '../../../components/BaseEChart.vue';
import ProjectCard from '../4-project/ProjectCard.vue';

type DashboardTab = 'tasks' | 'activities' | 'projects' | 'reports';

const route = useRoute();
const router = useRouter();
const taskStore = useTaskStore();
const projectStore = useProjectStore();
const langStore = useLangStore();

const activeTab = computed<DashboardTab>(() => {
  const tab = route.query.tab;
  if (tab === 'activities' || tab === 'projects' || tab === 'reports') {
    return tab;
  }
  return 'tasks';
});

function selectTab(tab: DashboardTab) {
  router.replace({
    path: '/dashboard',
    query: tab === 'tasks' ? {} : { tab }
  });
}

onMounted(async () => {
  await Promise.all([
    taskStore.fetchExplorerTasks(),
    projectStore.fetchProjects()
  ]);
});

function goToTasksWithStatus(status: string) {
  router.push({ path: '/tasks', query: { status } });
}

function getWireframeStatusLabel(status: string) {
  if (langStore.currentLang === 'km') {
    switch (status) {
      case 'IN_REVIEW':
        return 'ស្នើសុំពិនិត្យ';
      case 'IN_PROGRESS':
        return 'កំពុងធ្វើ';
      case 'DONE':
        return 'បញ្ចប់';
      default:
        return 'ថ្មី';
    }
  }
  switch (status) {
    case 'IN_REVIEW':
      return 'In Review';
    case 'IN_PROGRESS':
      return 'In Progress';
    case 'DONE':
      return 'Done';
    default:
      return 'New';
  }
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'IN_REVIEW':
      return 'badge-rev';
    case 'IN_PROGRESS':
      return 'badge-prog';
    case 'DONE':
      return 'badge-done';
    default:
      return 'badge-todo';
  }
}

function getActivityMeta(status: TaskStatus) {
  switch (status) {
    case 'IN_REVIEW':
      return {
        icon: 'mdi:magnify',
        circleClass: 'avatar-cyan',
        noteKm: 'បានដាក់ស្នើសុំពិនិត្យ',
        noteEn: 'Submitted for review'
      };
    case 'IN_PROGRESS':
      return {
        icon: 'mdi:progress-clock',
        circleClass: 'avatar-amber',
        noteKm: 'បានចាប់ផ្តើមធ្វើ',
        noteEn: 'Started working'
      };
    case 'DONE':
      return {
        icon: 'mdi:check-circle-outline',
        circleClass: 'avatar-green',
        noteKm: 'បានបញ្ចប់ការងារ',
        noteEn: 'Completed task'
      };
    default:
      return {
        icon: 'mdi:clipboard-text-outline',
        circleClass: 'avatar-blue',
        noteKm: 'បានបន្ថែមការងារថ្មី',
        noteEn: 'Added new task'
      };
  }
}

function formatActivityTime(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(langStore.currentLang === 'km' ? 'km-KH' : 'en-US', {
    month: 'short',
    day: 'numeric'
  });
}

const PROJECT_ACCENTS = ['amber', 'blue', 'emerald', 'purple'] as const;

const CHART_FONT_FAMILY = 'Kantumruy Pro, sans-serif';

const statusDonutOption = computed<EChartsCoreOption>(() => {
  const isKm = langStore.currentLang === 'km';
  return {
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0f172a',
      borderWidth: 0,
      textStyle: { color: '#ffffff', fontFamily: CHART_FONT_FAMILY, fontSize: 12 },
      formatter: '{b}: <b>{c}</b> ({d}%)'
    },
    legend: {
      bottom: 0,
      left: 'center',
      icon: 'circle',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 12,
      textStyle: { color: '#475569', fontSize: 12, fontFamily: CHART_FONT_FAMILY }
    },
    series: [
      {
        name: isKm ? 'ស្ថានភាពការងារ' : 'Task Status',
        type: 'pie',
        radius: ['50%', '76%'],
        center: ['50%', '42%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#ffffff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 600,
            color: '#0f172a',
            fontFamily: CHART_FONT_FAMILY
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 147, name: isKm ? 'ថ្មី' : 'New', itemStyle: { color: '#2563eb' } },
          { value: 47, name: isKm ? 'បញ្ជាក់' : 'Confirmed', itemStyle: { color: '#60a5fa' } },
          { value: 24, name: isKm ? 'មិនបញ្ជាក់' : 'Unconfirmed', itemStyle: { color: '#64748b' } },
          { value: 27, name: isKm ? 'កំពុងធ្វើ' : 'In Progress', itemStyle: { color: '#f59e0b' } },
          { value: 23, name: isKm ? 'ស្នើសុំពិនិត្យ' : 'In Review', itemStyle: { color: '#06b6d4' } },
          { value: 462, name: isKm ? 'បញ្ចប់' : 'Done', itemStyle: { color: '#10b981' } }
        ]
      }
    ]
  };
});

const weeklyTrendOption = computed<EChartsCoreOption>(() => {
  const isKm = langStore.currentLang === 'km';
  return {
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0f172a',
      borderWidth: 0,
      textStyle: { color: '#ffffff', fontFamily: CHART_FONT_FAMILY, fontSize: 12 }
    },
    legend: {
      top: 0,
      right: 0,
      icon: 'circle',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 16,
      textStyle: { color: '#475569', fontSize: 12, fontFamily: CHART_FONT_FAMILY }
    },
    grid: {
      left: 10,
      right: 16,
      top: 38,
      bottom: 8,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: isKm
        ? ['សប្តាហ៍ ១', 'សប្តាហ៍ ២', 'សប្តាហ៍ ៣', 'សប្តាហ៍ ៤', 'សប្តាហ៍ ៥', 'សប្តាហ៍ ៦']
        : ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 12, fontFamily: CHART_FONT_FAMILY }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: '#f1f5f9',
          type: 'dashed'
        }
      },
      axisLabel: { color: '#64748b', fontSize: 12, fontFamily: CHART_FONT_FAMILY }
    },
    series: [
      {
        name: isKm ? 'បញ្ចប់' : 'Completed',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { width: 2.5, color: '#10b981' },
        itemStyle: { color: '#10b981' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.24)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }
            ]
          }
        },
        data: [54, 68, 74, 82, 91, 93]
      },
      {
        name: isKm ? 'ការងារថ្មី' : 'New Tasks',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { width: 2.5, color: '#3b82f6' },
        itemStyle: { color: '#3b82f6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.2)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.02)' }
            ]
          }
        },
        data: [42, 48, 39, 52, 45, 57]
      }
    ]
  };
});

const teamWorkloadOption = computed<EChartsCoreOption>(() => {
  const isKm = langStore.currentLang === 'km';
  return {
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0f172a',
      borderWidth: 0,
      textStyle: { color: '#ffffff', fontFamily: CHART_FONT_FAMILY, fontSize: 12 }
    },
    legend: {
      top: 0,
      right: 0,
      icon: 'roundRect',
      itemWidth: 12,
      itemHeight: 10,
      itemGap: 16,
      textStyle: { color: '#475569', fontSize: 12, fontFamily: CHART_FONT_FAMILY }
    },
    grid: {
      left: 10,
      right: 20,
      top: 38,
      bottom: 8,
      containLabel: true
    },
    xAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: '#f1f5f9',
          type: 'dashed'
        }
      },
      axisLabel: { color: '#64748b', fontSize: 12, fontFamily: CHART_FONT_FAMILY }
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: isKm
        ? ['ពិសិដ្ឋ បញ្ញាវន្ត័', 'អាឡិច មឺស៊ើ', 'សុភា គីម', 'រិទ្ធី ដូ']
        : ['Piseth Panhavorn', 'Alex Mercer', 'Sophea Kim', 'Rithy Do'],
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#334155',
        fontSize: 12.5,
        fontWeight: 500,
        fontFamily: CHART_FONT_FAMILY
      }
    },
    series: [
      {
        name: isKm ? 'បញ្ចប់' : 'Completed',
        type: 'bar',
        stack: 'total',
        barWidth: 22,
        itemStyle: {
          color: '#10b981',
          borderRadius: [4, 0, 0, 4],
          borderColor: '#ffffff',
          borderWidth: 1
        },
        label: {
          show: true,
          color: '#ffffff',
          fontSize: 11,
          fontFamily: CHART_FONT_FAMILY
        },
        data: [138, 114, 118, 92]
      },
      {
        name: isKm ? 'កំពុងធ្វើ' : 'In Progress',
        type: 'bar',
        stack: 'total',
        barWidth: 22,
        itemStyle: {
          color: '#f59e0b',
          borderRadius: 0,
          borderColor: '#ffffff',
          borderWidth: 1
        },
        label: {
          show: true,
          color: '#ffffff',
          fontSize: 11,
          fontFamily: CHART_FONT_FAMILY
        },
        data: [14, 18, 12, 16]
      },
      {
        name: isKm ? 'ថ្មី' : 'New',
        type: 'bar',
        stack: 'total',
        barWidth: 22,
        itemStyle: {
          color: '#3b82f6',
          borderRadius: [0, 4, 4, 0],
          borderColor: '#ffffff',
          borderWidth: 1
        },
        label: {
          show: true,
          color: '#ffffff',
          fontSize: 11,
          fontFamily: CHART_FONT_FAMILY
        },
        data: [38, 42, 34, 33]
      }
    ]
  };
});
</script>

<template>
  <div class="dashboard-page">
    <div :class="['dashboard-grid', activeTab !== 'tasks' ? 'dashboard-grid-single' : '']">
      <!-- Left Column: Wireframe Tabs + Work Summary Card -->
      <div class="dashboard-left-col">
        <!-- Wireframe Pill Tabs -->
        <nav class="wireframe-tabs">
          <button
            type="button"
            class="tab-pill"
            :class="{ 'tab-pill-active': activeTab === 'tasks' }"
            @click="selectTab('tasks')"
          >
            {{ langStore.currentLang === 'km' ? 'ការងារ' : 'Tasks' }}
          </button>

          <button
            type="button"
            class="tab-pill"
            :class="{ 'tab-pill-active': activeTab === 'activities' }"
            @click="selectTab('activities')"
          >
            {{ langStore.currentLang === 'km' ? 'សកម្មភាព' : 'Activities' }}
          </button>

          <button
            type="button"
            class="tab-pill"
            :class="{ 'tab-pill-active': activeTab === 'projects' }"
            @click="selectTab('projects')"
          >
            {{ langStore.currentLang === 'km' ? 'គម្រោង' : 'Projects' }}
          </button>

          <button
            type="button"
            class="tab-pill"
            :class="{ 'tab-pill-active': activeTab === 'reports' }"
            @click="selectTab('reports')"
          >
            {{ langStore.currentLang === 'km' ? 'របាយការណ៍' : 'Reports' }}
          </button>
        </nav>

        <!-- Left Card: 4-Tab Content -->
        <section class="card summary-card">
          <!-- Tab 1: Tasks Work Summary -->
          <div v-if="activeTab === 'tasks'" class="summary-content-grid">
            <!-- Left Inner Column: Total, Colored Stacked Bar, Completion Box -->
            <div class="summary-left-inner">
              <div class="total-tasks-block">
                <span class="total-label">
                  {{ langStore.currentLang === 'km' ? 'ការងារសរុប' : 'Total Tasks' }}
                </span>
                <p class="total-number text-5xl font-medium text-slate-900 dark:text-slate-100 leading-none mt-1">
                  745
                </p>
                <div class="sub-tasks-summary">
                  <span class="stat-green">462 {{ langStore.currentLang === 'km' ? 'បញ្ចប់' : 'Done' }}</span>
                  <span class="stat-dot">•</span>
                  <span class="stat-muted">283 {{ langStore.currentLang === 'km' ? 'សល់' : 'Remaining' }}</span>
                  <span class="stat-red">(65 {{ langStore.currentLang === 'km' ? 'ផុតកំណត់' : 'Overdue' }})</span>
                </div>
              </div>

              <!-- Multi-Colored Stacked Progress Bar -->
              <div class="progress-block">
                <div class="stacked-bar">
                  <!-- Segment 1: Blue (147) -->
                  <div class="seg seg-blue" style="flex: 147">
                    <span>147</span>
                  </div>
                  <!-- Segment 2: Slate Gray -->
                  <div class="seg seg-slate" style="flex: 25"></div>
                  <!-- Segment 3: Orange -->
                  <div class="seg seg-orange" style="flex: 25"></div>
                  <!-- Segment 4: Cyan -->
                  <div class="seg seg-cyan" style="flex: 20"></div>
                  <!-- Segment 5: Green (462) -->
                  <div class="seg seg-green" style="flex: 462">
                    <span>462</span>
                  </div>
                </div>
                <div class="stacked-ticks">
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
              </div>

              <!-- Completion Rate Box -->
              <div class="completion-card-box">
                <div class="chart-icon-wrapper">
                  <Icon icon="mdi:chart-line" width="22" height="22" />
                </div>
                <div class="completion-texts">
                  <div class="completion-title">
                    {{ langStore.currentLang === 'km' ? 'អត្រាបញ្ចប់' : 'Completion Rate' }}
                  </div>
                  <div class="completion-percent">
                    62%
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Inner Column: 6 Status Rows matching Image -->
            <div class="summary-right-inner">
              <div class="status-category-list">
                <!-- 1. ថ្មី (147) -->
                <div class="status-row" @click="goToTasksWithStatus('TODO')">
                  <div class="status-left">
                    <span class="status-badge-box badge-blue">
                      <Icon icon="mdi:clipboard-text-outline" width="15" height="15" />
                    </span>
                    <span class="status-name">{{ langStore.currentLang === 'km' ? 'ថ្មី' : 'New' }}</span>
                  </div>
                  <div class="status-right">
                    <span class="status-count">147</span>
                    <Icon icon="mdi:chevron-right" width="18" height="18" class="arrow" />
                  </div>
                </div>

                <!-- 2. បញ្ជាក់ (47) -->
                <div class="status-row" @click="goToTasksWithStatus('TODO')">
                  <div class="status-left">
                    <span class="status-badge-box badge-blue">
                      <Icon icon="mdi:checkbox-marked" width="15" height="15" />
                    </span>
                    <span class="status-name">{{ langStore.currentLang === 'km' ? 'បញ្ជាក់' : 'Confirmed' }}</span>
                  </div>
                  <div class="status-right">
                    <span class="status-count">47</span>
                    <Icon icon="mdi:chevron-right" width="18" height="18" class="arrow" />
                  </div>
                </div>

                <!-- 3. មិនបញ្ជាក់ (24) -->
                <div class="status-row" @click="goToTasksWithStatus('TODO')">
                  <div class="status-left">
                    <span class="status-badge-box badge-slate">
                      <Icon icon="mdi:minus-box" width="15" height="15" />
                    </span>
                    <span class="status-name">{{ langStore.currentLang === 'km' ? 'មិនបញ្ជាក់' : 'Unconfirmed' }}</span>
                  </div>
                  <div class="status-right">
                    <span class="status-count">24</span>
                    <Icon icon="mdi:chevron-right" width="18" height="18" class="arrow" />
                  </div>
                </div>

                <!-- 4. កំពុងធ្វើ (27) -->
                <div class="status-row" @click="goToTasksWithStatus('IN_PROGRESS')">
                  <div class="status-left">
                    <span class="status-icon-bare icon-orange">
                      <Icon icon="mdi:clock-time-four-outline" width="20" height="20" />
                    </span>
                    <span class="status-name">{{ langStore.currentLang === 'km' ? 'កំពុងធ្វើ' : 'In Progress' }}</span>
                  </div>
                  <div class="status-right">
                    <span class="status-count">27</span>
                    <Icon icon="mdi:chevron-right" width="18" height="18" class="arrow" />
                  </div>
                </div>

                <!-- 5. ស្នើសុំពិនិត្យ (23) -->
                <div class="status-row" @click="goToTasksWithStatus('IN_REVIEW')">
                  <div class="status-left">
                    <span class="status-icon-bare icon-cyan">
                      <Icon icon="mdi:magnify" width="20" height="20" />
                    </span>
                    <span class="status-name">{{ langStore.currentLang === 'km' ? 'ស្នើសុំពិនិត្យ' : 'In Review' }}</span>
                  </div>
                  <div class="status-right">
                    <span class="status-count">23</span>
                    <Icon icon="mdi:chevron-right" width="18" height="18" class="arrow" />
                  </div>
                </div>

                <!-- 6. បញ្ចប់ (462) -->
                <div class="status-row" @click="goToTasksWithStatus('DONE')">
                  <div class="status-left">
                    <span class="status-icon-bare icon-green">
                      <Icon icon="mdi:check-circle" width="20" height="20" />
                    </span>
                    <span class="status-name">{{ langStore.currentLang === 'km' ? 'បញ្ចប់' : 'Done' }}</span>
                  </div>
                  <div class="status-right">
                    <span class="status-count">462</span>
                    <Icon icon="mdi:chevron-right" width="18" height="18" class="arrow" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 2: Recent Activities -->
          <div v-else-if="activeTab === 'activities'" class="tab-panel">
            <div class="tab-panel-header">
              <div class="tab-panel-title-group">
                <h2 class="tab-panel-title">
                  {{ langStore.currentLang === 'km' ? 'សកម្មភាពថ្មីៗ' : 'Recent Activities' }}
                </h2>
                <span class="tab-count-badge">
                  {{ taskStore.paginatedTasks.data.slice(0, 5).length }}
                </span>
              </div>
              <router-link to="/tasks" class="panel-link">
                {{ langStore.currentLang === 'km' ? 'ទាំងអស់' : 'All' }} →
              </router-link>
            </div>

            <div class="panel-list">
              <div
                v-for="task in taskStore.paginatedTasks.data.slice(0, 5)"
                :key="`act-${task.id}`"
                class="activity-row"
                @click="router.push(`/tasks/${task.id}`)"
              >
                <div :class="['activity-icon-circle', getActivityMeta(task.status).circleClass]">
                  <Icon :icon="getActivityMeta(task.status).icon" width="17" height="17" />
                </div>

                <div class="activity-info">
                  <div class="activity-title">
                    {{ langStore.currentLang === 'km' ? task.titleKm : task.title }}
                  </div>
                  <div class="activity-meta">
                    <span class="activity-action-note">
                      {{
                        langStore.currentLang === 'km'
                          ? getActivityMeta(task.status).noteKm
                          : getActivityMeta(task.status).noteEn
                      }}
                    </span>
                    <span>·</span>
                    <span>{{ task.code.replace('#', '') }}</span>
                    <span>·</span>
                    <span>{{ formatActivityTime(task.updatedAt) }}</span>
                  </div>
                </div>

                <Icon icon="mdi:chevron-right" width="18" height="18" class="arrow" />
              </div>
            </div>
          </div>

          <!-- Tab 3: Active Projects -->
          <div v-else-if="activeTab === 'projects'" class="tab-panel">
            <div class="tab-panel-header">
              <div class="tab-panel-title-group">
                <h2 class="tab-panel-title">
                  {{ langStore.currentLang === 'km' ? 'គម្រោងសកម្ម' : 'Active Projects' }}
                </h2>
                <span class="tab-count-badge">
                  {{ projectStore.projects.length }}
                </span>
              </div>
              <router-link to="/projects" class="panel-link">
                {{ langStore.currentLang === 'km' ? 'ទាំងអស់' : 'All' }} →
              </router-link>
            </div>

            <div v-if="projectStore.projects.length > 0" class="projects-card-grid">
              <ProjectCard
                v-for="(project, index) in projectStore.projects"
                :key="`proj-${project.id}`"
                :project="project"
                :accent="PROJECT_ACCENTS[index % PROJECT_ACCENTS.length]"
                :tasks-done="taskStore.getProjectTaskCounts(project.id).tasksDone"
                :tasks-total="taskStore.getProjectTaskCounts(project.id).tasksTotal"
              />
            </div>

            <div v-else class="panel-empty">
              {{ langStore.currentLang === 'km' ? 'មិនទាន់មានគម្រោងនៅឡើយទេ' : 'No projects available yet.' }}
            </div>
          </div>

          <!-- Tab 4: Progress Report -->
          <div v-else class="tab-panel">
            <div class="tab-panel-header">
              <div class="tab-panel-title-group">
                <h2 class="tab-panel-title">
                  {{ langStore.currentLang === 'km' ? 'របាយការណ៍វឌ្ឍនភាព' : 'Progress Report' }}
                </h2>
              </div>
              <router-link to="/tasks" class="panel-link">
                {{ langStore.currentLang === 'km' ? 'មើលការងារ' : 'View Tasks' }} →
              </router-link>
            </div>

            <!-- Interactive Apache ECharts Panels -->
            <div class="report-charts-stack">
              <div class="report-charts-grid">
                <div class="report-chart-card">
                  <h3 class="report-chart-title">
                    {{ langStore.currentLang === 'km' ? 'សមាមាត្រស្ថានភាពការងារ' : 'Task Status Distribution' }}
                  </h3>
                  <BaseEChart :option="statusDonutOption" height="290px" />
                </div>

                <div class="report-chart-card">
                  <h3 class="report-chart-title">
                    {{ langStore.currentLang === 'km' ? 'និន្នាការបញ្ចប់ការងារប្រចាំសប្តាហ៍' : 'Weekly Completion Trend' }}
                  </h3>
                  <BaseEChart :option="weeklyTrendOption" height="290px" />
                </div>
              </div>

              <div class="report-chart-card">
                <h3 class="report-chart-title">
                  {{ langStore.currentLang === 'km' ? 'ការងារតាមសមាជិកក្រុម' : 'Workload by Team Member' }}
                </h3>
                <BaseEChart :option="teamWorkloadOption" height="260px" />
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Right Column: Newly Assigned Tasks (Shown only on Tasks tab) -->
      <div v-if="activeTab === 'tasks'" class="dashboard-right-col">
        <section class="card tasks-card">
          <div class="card-header-row">
            <h2 class="card-title">
              {{ langStore.currentLang === 'km' ? 'ការងារចាត់តាំងថ្មី' : 'Newly Assigned Tasks' }}
            </h2>
            <router-link to="/tasks/new" class="btn-create-wireframe">
              + {{ langStore.currentLang === 'km' ? 'បង្កើត' : 'Create' }}
            </router-link>
          </div>

          <div class="tasks-mini-list">
            <div
              v-for="(task, index) in taskStore.paginatedTasks.data.slice(0, 5)"
              :key="task.id"
              class="task-row-card"
              @click="router.push(`/tasks/${task.id}`)"
            >
              <!-- Soft pastel circle avatar with Khmer letter -->
              <div
                :class="[
                  'task-circle-avatar',
                  ['avatar-blue', 'avatar-purple', 'avatar-green', 'avatar-amber', 'avatar-cyan'][index % 5]
                ]"
              >
                <span>{{ ['ក', 'ខ', 'គ', 'ឃ', 'ង'][index % 5] }}</span>
              </div>

              <!-- Task Info -->
              <div class="task-info">
                <div class="task-title-text">
                  {{ langStore.currentLang === 'km' ? task.titleKm : task.title }}
                </div>
                <div class="task-sub-meta">
                  <span>{{ task.code.replace('#', '') }}</span>
                  <span>·</span>
                  <span>{{ task.durationKm || '១ សប្តាហ៍' }}</span>
                  <span>·</span>
                  <span>{{ langStore.currentLang === 'km' ? `មតិ ${task.commentsCount || 4}` : `${task.commentsCount || 4} comments` }}</span>
                </div>
              </div>

              <!-- Right Status Badge & User Icon -->
              <div class="task-right-col">
                <span :class="['wireframe-pill-badge', getStatusBadgeClass(task.status)]">
                  {{ getWireframeStatusLabel(task.status) }}
                </span>
                <Icon icon="mdi:account-circle-outline" width="22" height="22" class="task-user-icon" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-page {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0.75rem 1.5rem 2.5rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1.28fr 0.9fr;
  gap: 1.5rem;
  align-items: stretch;
}

.dashboard-grid-single {
  grid-template-columns: 1fr;
}

.dashboard-left-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.dashboard-right-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

/* Wireframe Tabs */
.wireframe-tabs {
  display: flex;
  gap: 0.65rem;
  margin-bottom: 0.85rem;
}

.tab-pill {
  padding: 0.55rem 1.7rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-weight: 500;
  font-size: 0.95rem;
  line-height: 1.5;
  font-family: inherit;
  text-decoration: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.12s ease;
}

.tab-pill:hover {
  background-color: #f8fafc;
}

.tab-pill-active {
  background-color: #0f172a !important;
  color: #ffffff !important;
  border-color: #0f172a !important;
}

.card {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 1.35rem 1.5rem;
  box-shadow: none;
}

.summary-card {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

/* Left Card 2-Column Inner Layout */
.summary-content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  align-items: stretch;
  flex: 1;
}

.summary-left-inner {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.total-tasks-block {
  display: flex;
  flex-direction: column;
}

.total-label {
  font-size: 0.95rem;
  font-weight: 500;
  color: #0f172a;
  margin: 0;
}

.total-number {
  font-family: 'Kantumruy Pro', sans-serif;
  font-size: 36px;
  font-weight: 500;
  color: #0f172a;
  line-height: 36px;
  margin: 4px 0 0 0;
}

.sub-tasks-summary {
  font-size: 0.825rem;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
  margin-top: 8px;
}

.stat-green {
  color: #16a34a;
  font-weight: 500;
}

.stat-dot {
  color: #94a3b8;
  margin: 0 2px;
}

.stat-muted {
  color: #64748b;
  font-weight: 400;
}

.stat-red {
  color: #ef4444;
  font-weight: 500;
  margin-left: 2px;
}

/* Multi-Colored Stacked Progress Bar */
.progress-block {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin: 0.5rem 0;
}

.stacked-bar {
  display: flex;
  height: 22px;
  border-radius: 6px;
  overflow: hidden;
  background-color: #e2e8f0;
  width: 100%;
}

.seg {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
  height: 100%;
}

.seg-blue {
  background-color: #2563eb;
  color: #ffffff;
}

.seg-slate {
  background-color: #64748b;
}

.seg-orange {
  background-color: #f59e0b;
}

.seg-cyan {
  background-color: #06b6d4;
}

.seg-green {
  background-color: #16a34a;
  color: #ffffff;
}

.stacked-ticks {
  display: flex;
  justify-content: space-between;
  font-size: 0.775rem;
  color: #64748b;
  padding: 0 1px;
}

/* Completion Rate Box */
.completion-card-box {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  border-radius: 10px;
  padding: 0.75rem 1rem;
  background-color: #f8fafc;
  border: 1px solid #f1f5f9;
}

.chart-icon-wrapper {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background-color: #ede9fe;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4338ca;
  flex-shrink: 0;
}

.completion-texts {
  display: flex;
  flex-direction: column;
}

.completion-title {
  font-size: 0.775rem;
  color: #64748b;
}

.completion-percent {
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
}

/* Right Inner: 6 Status Rows */
.summary-right-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.status-category-list {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  gap: 0.45rem;
}

.status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #f1f5f9;
  border-radius: 8px;
  padding: 0.45rem 0.85rem;
  cursor: pointer;
  background: #ffffff;
  transition: all 0.12s ease;
}

.status-row:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

.status-left {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.status-badge-box {
  width: 22px;
  height: 22px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.badge-blue {
  background-color: #2563eb;
  color: #ffffff;
}

.badge-slate {
  background-color: #64748b;
  color: #ffffff;
}

.status-icon-bare {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-orange {
  color: #f59e0b;
}

.icon-cyan {
  color: #0284c7;
}

.icon-green {
  color: #10b981;
}

.status-name {
  font-size: 0.875rem;
  color: #475569;
}

.status-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-count {
  font-size: 0.95rem;
  font-weight: 500;
  color: #0f172a;
}

.arrow {
  color: #94a3b8;
  font-size: 1.15rem;
}

/* Right Card: Newly Assigned Tasks */
.tasks-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.card-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
}

.btn-create-wireframe {
  display: inline-flex;
  align-items: center;
  background: #eff6ff;
  color: #2563eb;
  border-radius: 8px;
  padding: 0.38rem 0.9rem;
  font-weight: 500;
  font-size: 0.875rem;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.btn-create-wireframe:hover {
  background: #dbeafe;
}

.tasks-mini-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  flex: 1;
  justify-content: space-between;
}

.task-row-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.65rem 0.9rem;
  cursor: pointer;
  background: #ffffff;
  transition: all 0.12s ease;
}

.task-row-card:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

.task-circle-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 600;
  flex-shrink: 0;
}

.avatar-blue {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.avatar-purple {
  background-color: #ede9fe;
  color: #5b21b6;
}

.avatar-green {
  background-color: #dcfce7;
  color: #15803d;
}

.avatar-amber {
  background-color: #fef3c7;
  color: #b45309;
}

.avatar-cyan {
  background-color: #e0f2fe;
  color: #0369a1;
}

.task-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.task-title-text {
  font-size: 0.925rem;
  font-weight: 500;
  color: #0f172a;
  line-height: 1.35;
}

.task-sub-meta {
  font-size: 0.8rem;
  color: #64748b;
  display: flex;
  gap: 0.35rem;
}

.task-right-col {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
}

.wireframe-pill-badge {
  font-size: 0.78rem;
  font-weight: 500;
  border: none;
  border-radius: 999px;
  padding: 0.24rem 0.65rem;
  white-space: nowrap;
}

.badge-todo {
  background-color: #eff6ff;
  color: #1d4ed8;
}

.badge-prog {
  background-color: #fef3c7;
  color: #b45309;
}

.badge-rev {
  background-color: #e0f2fe;
  color: #0369a1;
}

.badge-done {
  background-color: #dcfce7;
  color: #15803d;
}

.task-user-icon {
  color: #64748b;
}

/* Tab Panels (Activities / Projects / Reports) */
.tab-panel {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.tab-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.85rem;
}

.tab-panel-title-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.tab-panel-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: #0f172a;
}

.tab-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 0.45rem;
  border-radius: 999px;
  background-color: #f1f5f9;
  color: #475569;
  font-size: 0.78rem;
  font-weight: 600;
}

.panel-link {
  font-size: 0.85rem;
  font-weight: 500;
  color: #2563eb;
  text-decoration: none;
  padding: 0.25rem 0.65rem;
  border-radius: 6px;
  background-color: #eff6ff;
  transition: background-color 0.12s ease;
}

.panel-link:hover {
  background-color: #dbeafe;
}

.panel-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  justify-content: space-between;
}

.projects-card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.25rem;
}

.activity-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid #f1f5f9;
  border-radius: 10px;
  padding: 0.5rem 0.8rem;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.12s ease;
}

.activity-row:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

.activity-icon-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.activity-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.activity-title {
  font-size: 0.9rem;
  font-weight: 500;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-meta {
  font-size: 0.78rem;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.activity-action-note {
  color: #475569;
  font-weight: 500;
}

.panel-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 0.9rem;
  border: 1px dashed #e2e8f0;
  border-radius: 10px;
  padding: 1.5rem;
}

/* Reports Tab */
.report-charts-stack {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.report-charts-grid {
  display: grid;
  grid-template-columns: 1fr 1.35fr;
  gap: 1.25rem;
}

.report-chart-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.15rem 1.25rem;
  background: #ffffff;
  box-shadow: none;
  min-width: 0;
}

.report-chart-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 0.75rem 0;
}

@media (max-width: 1024px) {
  .projects-card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 960px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .summary-content-grid {
    grid-template-columns: 1fr;
  }

  .report-charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .projects-card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
