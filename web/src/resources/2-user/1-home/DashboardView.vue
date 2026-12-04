<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { useTaskStore } from '../../../stores/taskStore';
import { useLangStore } from '../../../stores/langStore';

const router = useRouter();
const taskStore = useTaskStore();
const langStore = useLangStore();

onMounted(async () => {
  await taskStore.fetchExplorerTasks();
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
</script>

<template>
  <div class="dashboard-page">
    <div class="dashboard-grid">
      <!-- Left Column: Wireframe Tabs + Work Summary Card -->
      <div class="dashboard-left-col">
        <!-- Wireframe Pill Tabs -->
        <nav class="wireframe-tabs">
          <router-link
            to="/dashboard"
            class="tab-pill tab-pill-active"
          >
            {{ langStore.currentLang === 'km' ? 'ការងារ' : 'Tasks' }}
          </router-link>

          <button type="button" class="tab-pill">
            {{ langStore.currentLang === 'km' ? 'សកម្មភាព' : 'Activities' }}
          </button>

          <router-link
            to="/projects"
            class="tab-pill"
          >
            {{ langStore.currentLang === 'km' ? 'គម្រោង' : 'Projects' }}
          </router-link>

          <button type="button" class="tab-pill">
            {{ langStore.currentLang === 'km' ? 'របាយការណ៍' : 'Reports' }}
          </button>
        </nav>

        <!-- Left Card: Work Summary matching User's Image -->
        <section class="card summary-card">
          <!-- 2 Columns inside Left Card: Summary Stats + 6 Status Rows -->
          <div class="summary-content-grid">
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
        </section>
      </div>

      <!-- Right Column: Newly Assigned Tasks -->
      <div class="dashboard-right-col">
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
              <!-- Black circle avatar with Khmer letter 'ក' -->
              <div class="task-circle-avatar">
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
                <span class="wireframe-pill-badge">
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

.dashboard-left-col {
  display: flex;
  flex-direction: column;
}

.dashboard-right-col {
  display: flex;
  flex-direction: column;
}

/* Wireframe Tabs */
.wireframe-tabs {
  display: flex;
  gap: 0.65rem;
  margin-bottom: 0.85rem;
}

.tab-pill {
  padding: 0.45rem 1.65rem;
  border-radius: 6px;
  border: 1.5px solid #0f172a;
  background: #ffffff;
  color: #0f172a;
  font-weight: normal;
  font-size: 0.95rem;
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
  background-color: #000000 !important;
  color: #ffffff !important;
  border-color: #000000 !important;
}

.card {
  background: #ffffff;
  border: 1.5px solid #0f172a;
  border-radius: 8px;
  padding: 1.25rem 1.5rem;
  box-shadow: none;
}

.summary-card {
  display: flex;
  flex-direction: column;
  flex: 1;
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
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
}

.btn-create-wireframe {
  color: #0284c7;
  font-weight: 700;
  font-size: 0.875rem;
  text-decoration: underline;
  cursor: pointer;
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
  border: 1.5px solid #0f172a;
  border-radius: 6px;
  padding: 0.55rem 0.75rem;
  cursor: pointer;
  background: #ffffff;
  transition: all 0.12s ease;
}

.task-row-card:hover {
  background-color: #f8fafc;
}

.task-circle-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #000000;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 700;
  flex-shrink: 0;
}

.task-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.task-title-text {
  font-size: 0.9rem;
  color: #0f172a;
  line-height: 1.25;
}

.task-sub-meta {
  font-size: 0.725rem;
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
  font-size: 0.75rem;
  color: #0f172a;
  border: 1.5px solid #0f172a;
  border-radius: 6px;
  padding: 0.18rem 0.6rem;
  background-color: #ffffff;
  white-space: nowrap;
}

.task-user-icon {
  color: #0f172a;
}

@media (max-width: 960px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .summary-content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
