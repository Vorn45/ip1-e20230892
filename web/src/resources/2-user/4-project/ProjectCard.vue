<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import type { Project, ProjectStatus } from '../../../types';
import { useLangStore } from '../../../stores/langStore';

export type ProjectAccent = 'amber' | 'blue' | 'emerald' | 'purple';

const props = withDefaults(
  defineProps<{
    project: Project;
    tasksDone?: number;
    tasksTotal?: number;
    activitiesDone?: number;
    activitiesTotal?: number;
    accent?: ProjectAccent;
  }>(),
  {
    accent: 'amber'
  }
);

const router = useRouter();
const langStore = useLangStore();

const ACCENT_PALETTE: Record<
  ProjectAccent,
  { strip: string; main: string; text: string }
> = {
  amber: { strip: '#fefce8', main: '#f59e0b', text: '#d97706' },
  blue: { strip: '#eff6ff', main: '#3b82f6', text: '#2563eb' },
  emerald: { strip: '#ecfdf5', main: '#10b981', text: '#059669' },
  purple: { strip: '#f5f3ff', main: '#8b5cf6', text: '#7c3aed' }
};

const STATUS_TASK_FALLBACKS: Record<ProjectStatus, { done: number; total: number }> = {
  COMPLETED: { done: 18, total: 18 },
  ACTIVE: { done: 26, total: 46 },
  PLANNING: { done: 4, total: 20 },
  ARCHIVED: { done: 12, total: 12 }
};

const STATUS_ACTIVITY_FALLBACKS: Record<ProjectStatus, { done: number; total: number }> = {
  COMPLETED: { done: 12, total: 12 },
  ACTIVE: { done: 6, total: 10 },
  PLANNING: { done: 2, total: 8 },
  ARCHIVED: { done: 8, total: 8 }
};

const palette = computed(() => ACCENT_PALETTE[props.accent]);

const cardStyle = computed(() => ({
  '--accent-strip': palette.value.strip,
  '--accent-main': palette.value.main,
  '--accent-text': palette.value.text
}));

const displayTitle = computed(() =>
  langStore.currentLang === 'km'
    ? props.project.titleKm || props.project.title
    : props.project.title
);

const projectSubtitle = computed(
  () => `${props.project.title} (${String(props.project.id).padStart(4, '0')})`
);

const tasksTotalCount = computed(() => {
  if (props.tasksTotal !== undefined) return props.tasksTotal;
  return STATUS_TASK_FALLBACKS[props.project.status].total;
});

const tasksDoneCount = computed(() => {
  if (props.tasksTotal !== undefined) return props.tasksDone ?? 0;
  return STATUS_TASK_FALLBACKS[props.project.status].done;
});

const tasksPercent = computed(() => {
  if (tasksTotalCount.value <= 0) return 0;
  return Math.min(100, Math.round((tasksDoneCount.value / tasksTotalCount.value) * 100));
});

const activitiesTotalCount = computed(() => {
  if (props.activitiesTotal !== undefined) return props.activitiesTotal;
  return STATUS_ACTIVITY_FALLBACKS[props.project.status].total;
});

const activitiesDoneCount = computed(() => {
  if (props.activitiesTotal !== undefined) return props.activitiesDone ?? 0;
  return STATUS_ACTIVITY_FALLBACKS[props.project.status].done;
});

const activitiesPercent = computed(() => {
  if (activitiesTotalCount.value <= 0) return 0;
  return Math.min(
    100,
    Math.round((activitiesDoneCount.value / activitiesTotalCount.value) * 100)
  );
});

const TEAM_AVATARS = [
  { initial: 'P', bg: '#3b82f6' },
  { initial: 'A', bg: '#ec4899' },
  { initial: 'S', bg: '#10b981' },
  { initial: 'R', bg: '#f59e0b' }
];

function goToProject() {
  router.push(`/projects/${props.project.id}`);
}
</script>

<template>
  <article class="project-card" :style="cardStyle" @click="goToProject">
    <!-- Left Pale Accent Strip -->
    <div class="left-accent-strip" aria-hidden="true"></div>

    <!-- Header / Identity Area -->
    <header class="card-header">
      <div class="emblem-circle" aria-hidden="true">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2.75L20.25 7.35L12 11.95L3.75 7.35L12 2.75Z"
            fill="rgba(255, 255, 255, 0.14)"
          />
          <path
            d="M12 2.75L20.25 7.35V16.65L12 21.25L3.75 16.65V7.35L12 2.75Z"
            stroke="#f8fafc"
            stroke-width="1.7"
            stroke-linejoin="round"
          />
          <path
            d="M12 11.95L20.25 7.35M12 11.95L3.75 7.35M12 11.95V21.25"
            stroke="#f8fafc"
            stroke-width="1.7"
            stroke-linejoin="round"
          />
        </svg>
      </div>

      <div class="header-main">
        <div class="title-row">
          <h3 class="card-title">
            <router-link
              :to="`/projects/${project.id}`"
              class="title-link"
              @click.stop
            >
              {{ displayTitle }}
            </router-link>
          </h3>

          <div class="header-badges">
            <span class="h-badge-halo" aria-hidden="true">
              <span class="h-badge-pill">H</span>
            </span>
            <button
              type="button"
              class="more-btn"
              :aria-label="langStore.currentLang === 'km' ? 'បើកគម្រោង' : 'Open project'"
              @click.stop="goToProject"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="5.5" r="1.75" />
                <circle cx="12" cy="12" r="1.75" />
                <circle cx="12" cy="18.5" r="1.75" />
              </svg>
            </button>
          </div>
        </div>

        <p class="card-subtitle">{{ projectSubtitle }}</p>
      </div>
    </header>

    <!-- Progress Bar & Metric Rows -->
    <div class="card-body">
      <div
        class="progress-track"
        role="progressbar"
        :aria-valuenow="tasksPercent"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div class="progress-fill" :style="{ width: `${tasksPercent}%` }"></div>
      </div>

      <div class="metric-rows">
        <div class="metric-row">
          <span class="metric-label">
            {{ langStore.currentLang === 'km' ? 'ការងារ' : 'Tasks' }}
          </span>
          <span class="metric-value-accent">
            {{ tasksPercent }}% · {{ tasksDoneCount }}/{{ tasksTotalCount }}
          </span>
        </div>

        <div class="metric-row">
          <span class="metric-label">
            {{ langStore.currentLang === 'km' ? 'សកម្មភាព' : 'Activities' }}
          </span>
          <span class="metric-pill">
            {{ activitiesPercent }}% · {{ activitiesDoneCount }}/{{ activitiesTotalCount }}
          </span>
        </div>
      </div>
    </div>

    <!-- Footer Divider + Avatar Stack & Comment Bubble -->
    <footer class="card-footer">
      <div class="avatar-stack" aria-hidden="true">
        <span
          v-for="(member, idx) in TEAM_AVATARS"
          :key="idx"
          class="avatar-circle"
          :style="{ backgroundColor: member.bg }"
        >
          {{ member.initial }}
        </span>
        <span class="avatar-circle avatar-extra">+1</span>
      </div>

      <span class="comment-icon" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
          />
        </svg>
      </span>
    </footer>
  </article>
</template>

<style scoped>
.project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow: none;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.project-card:hover {
  border-color: #cbd5e1;
}

.left-accent-strip {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 48px;
  background-color: var(--accent-strip);
  pointer-events: none;
  z-index: 0;
}

/* Header */
.card-header {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1.1rem 1.15rem 0 22px;
}

.emblem-circle {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background-color: #0f172a;
  border: 2.5px solid var(--accent-main);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-main {
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 500;
  color: #0f172a;
  line-height: 1.35;
  min-width: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.title-link {
  color: inherit;
  text-decoration: none;
}

.title-link:hover {
  color: #2563eb;
}

.header-badges {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.h-badge-halo {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #f1f5f9;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.h-badge-pill {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #3b82f6;
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.more-btn {
  border: none;
  background: transparent;
  color: #64748b;
  padding: 0.15rem;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.more-btn:hover {
  background-color: #f1f5f9;
  color: #334155;
}

.card-subtitle {
  margin: 0.2rem 0 0;
  font-size: 0.85rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Body: Progress Bar & Metric Rows */
.card-body {
  position: relative;
  z-index: 1;
  margin-left: 48px;
  padding: 0.95rem 1.15rem 1rem 1rem;
  flex: 1;
}

.progress-track {
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background-color: #e2e8f0;
  overflow: hidden;
  margin-bottom: 0.9rem;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background-color: var(--accent-main);
  transition: width 0.25s ease;
}

.metric-rows {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.metric-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.metric-label {
  font-size: 0.85rem;
  color: #475569;
  font-weight: 400;
}

.metric-value-accent {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--accent-text);
}

.metric-pill {
  background-color: #f1f5f9;
  color: #475569;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.825rem;
  font-weight: 500;
}

/* Footer */
.card-footer {
  position: relative;
  z-index: 1;
  margin-left: 48px;
  padding: 0.75rem 1.15rem 0.95rem 1rem;
  border-top: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.avatar-stack {
  display: flex;
  align-items: center;
}

.avatar-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid #ffffff;
  margin-left: -8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1;
}

.avatar-circle:first-child {
  margin-left: 0;
}

.avatar-extra {
  background-color: #64748b;
  font-size: 0.68rem;
}

.comment-icon {
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
