<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { Icon } from '@iconify/vue';
import { useUserStore } from '../stores/userStore';
import { useLangStore } from '../stores/langStore';

const route = useRoute();
const userStore = useUserStore();
const langStore = useLangStore();

const showRoleModal = ref(false);

function handleSelectUser(userId: number) {
  userStore.switchUser(userId);
  showRoleModal.value = false;
}
</script>

<template>
  <header class="app-header">
    <!-- 1. Tall Top Gray Cover Banner (Matching Balsamiq Wireframe Page 5) -->
    <div class="cover-banner">
      <div class="banner-top-row">
        <!-- Right Utility Buttons -->
        <div class="banner-tools-right">
          <button type="button" class="btn-tool-icon" title="Notifications">
            <Icon icon="mdi:bell" width="17" height="17" />
          </button>

          <button
            type="button"
            class="btn-tool btn-lang-tool"
            @click="langStore.toggleLang()"
            :title="langStore.currentLang === 'km' ? 'Switch to English' : 'ប្តូរទៅភាសាខ្មែរ'"
          >
            <!-- Cambodia Flag -->
            <svg
              v-if="langStore.currentLang === 'km'"
              class="flag-icon"
              viewBox="0 0 64 48"
              width="18"
              height="13"
            >
              <rect width="64" height="48" fill="#032ea6" />
              <rect y="12" width="64" height="24" fill="#e00025" />
              <g fill="#ffffff">
                <path d="M32 16l-3.5 5.5h7zM24 20l-3 4.5h6zM40 20l-3 4.5h6zM18 24.5h28v4.5H18zM20 29h24v2H20z" />
              </g>
            </svg>

            <!-- UK Flag -->
            <svg
              v-else
              class="flag-icon"
              viewBox="0 0 60 30"
              width="18"
              height="13"
            >
              <clipPath id="uk-flag-svg"><path d="M0,0 v30 h60 v-30 z"/></clipPath>
              <g clip-path="url(#uk-flag-svg)">
                <path d="M0,0 v30 h60 v-30 z" fill="#012169"/>
                <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>
                <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="4"/>
                <path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/>
                <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/>
              </g>
            </svg>

            <span>{{ langStore.currentLang === 'km' ? 'ខ្មែរ' : 'EN' }}</span>
          </button>

          <button type="button" class="btn-tool-icon" title="Edit Profile">
            <Icon icon="mdi:pencil-outline" width="17" height="17" />
          </button>

          <button type="button" class="btn-tool-icon" title="More Options">
            <Icon icon="mdi:dots-horizontal" width="17" height="17" />
          </button>
        </div>
      </div>
    </div>

    <!-- 2. Profile Area (White background with overlapping circular avatar) -->
    <div class="profile-section">
      <div class="profile-inner">
        <div class="profile-row">
          <!-- Big Avatar positioned 50% across the banner boundary -->
          <div class="avatar-wrapper">
            <div class="avatar-large">
              <Icon icon="mdi:account" width="60" height="60" />
            </div>
          </div>

          <!-- User Details -->
          <div class="profile-details">
            <!-- Line 1: Name -->
            <div class="profile-line">
              <span class="icon-slot">
                <Icon icon="mdi:account-outline" width="20" height="20" />
              </span>
              <span class="profile-name-text">
                {{ langStore.currentLang === 'km' ? userStore.currentUser?.nameKm : userStore.currentUser?.name }}
              </span>
            </div>

            <!-- Line 2: Phone Number (Moved up above role) -->
            <div class="profile-line">
              <span class="icon-slot">
                <Icon icon="mdi:phone" width="17" height="17" />
              </span>
              <span class="profile-phone-text">
                {{ userStore.currentUser?.phone }}
              </span>
            </div>

            <!-- Line 3: Role (After phone number) -->
            <div class="profile-line">
              <span class="icon-slot"></span>
              <span class="profile-role-text">
                {{ langStore.currentLang === 'km' ? userStore.currentUser?.roleTitleKm : userStore.currentUser?.role }}
              </span>
            </div>
          </div>

          <!-- Right Action Buttons -->
          <div class="profile-actions">
            <button
              type="button"
              class="btn-wireframe"
              @click="showRoleModal = true"
            >
              {{ langStore.currentLang === 'km' ? 'តួនាទី និង ភារកិច្ច' : 'Role & Persona' }}
            </button>
            <button type="button" class="btn-wireframe">
              {{ langStore.currentLang === 'km' ? 'រចនាសម្ព័ន្ធ' : 'Org Structure' }}
            </button>
          </div>
        </div>

        <!-- 3. Wireframe Pill Tabs (Hidden on /dashboard where they are placed in the left column) -->
        <nav v-if="route.path !== '/dashboard'" class="wireframe-tabs">
          <router-link
            to="/dashboard"
            class="tab-pill"
            :class="{
              'tab-pill-active':
                (route.path === '/dashboard' && (!route.query.tab || route.query.tab === 'tasks')) ||
                route.path.startsWith('/tasks')
            }"
          >
            {{ langStore.currentLang === 'km' ? 'ការងារ' : 'Tasks' }}
          </router-link>

          <router-link
            to="/dashboard?tab=activities"
            class="tab-pill"
            :class="{ 'tab-pill-active': route.query.tab === 'activities' }"
          >
            {{ langStore.currentLang === 'km' ? 'សកម្មភាព' : 'Activities' }}
          </router-link>

          <router-link
            to="/projects"
            class="tab-pill"
            :class="{
              'tab-pill-active':
                route.path.startsWith('/projects') ||
                (route.path === '/dashboard' && route.query.tab === 'projects')
            }"
          >
            {{ langStore.currentLang === 'km' ? 'គម្រោង' : 'Projects' }}
          </router-link>

          <router-link
            to="/dashboard?tab=reports"
            class="tab-pill"
            :class="{ 'tab-pill-active': route.query.tab === 'reports' }"
          >
            {{ langStore.currentLang === 'km' ? 'របាយការណ៍' : 'Reports' }}
          </router-link>
        </nav>
      </div>
    </div>

    <!-- Role Switcher Modal (Balsamiq Page 11) -->
    <div v-if="showRoleModal" class="modal-overlay" @click.self="showRoleModal = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">
            {{ langStore.currentLang === 'km' ? 'ផ្លាស់ប្តូរតួនាទីប្រើប្រាស់' : 'Switch User Role / Persona' }}
          </h3>
          <button type="button" class="close-btn" @click="showRoleModal = false">
            <Icon icon="mdi:close" width="18" height="18" />
          </button>
        </div>
        <p class="modal-subtitle">
          {{ langStore.currentLang === 'km' ? 'ជ្រើសរើសតួនាទីដើម្បីសាកល្បងសិទ្ធិ និង មុខងារប្រព័ន្ធ' : 'Select a persona to test ownership rules and permissions:' }}
        </p>

        <div class="roles-list">
          <div
            v-for="user in userStore.users"
            :key="user.id"
            :class="['role-option', userStore.currentUser?.id === user.id ? 'role-selected' : '']"
            @click="handleSelectUser(user.id)"
          >
            <div class="role-option-info">
              <span class="role-opt-name">
                {{ langStore.currentLang === 'km' ? user.nameKm : user.name }}
              </span>
              <span class="role-opt-title">
                {{ langStore.currentLang === 'km' ? user.roleTitleKm : user.role }}
              </span>
            </div>
            <Icon
              v-if="userStore.currentUser?.id === user.id"
              icon="mdi:check-circle"
              width="20"
              height="20"
              class="check-mark-icon"
            />
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-outline" @click="showRoleModal = false">
            {{ langStore.currentLang === 'km' ? 'បិទ' : 'Close' }}
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background-color: #ffffff;
}

/* 1. Soft Friendly Cover Banner */
.cover-banner {
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 55%, #eef2ff 100%);
  border-bottom: 1px solid #e2e8f0;
  height: 200px;
  position: relative;
}

.banner-top-row {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0.85rem 1.5rem;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.banner-tools-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-tool,
.btn-tool-icon {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 0.35rem 0.65rem;
  font-size: 0.85rem;
  font-family: inherit;
  font-weight: 500;
  color: #1e293b;
  box-shadow: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  transition: all 0.12s ease;
  min-height: 32px;
}

.btn-tool-icon {
  width: 32px;
  padding: 0;
}

.btn-tool:hover,
.btn-tool-icon:hover {
  background-color: #f8fafc;
}

/* 2. White Profile Section */
.profile-section {
  background-color: #ffffff;
  padding-bottom: 1.25rem;
}

.profile-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.profile-row {
  display: flex;
  align-items: flex-start;
  gap: 1.75rem;
  position: relative;
}

.avatar-wrapper {
  flex-shrink: 0;
  margin-top: -55px; /* Overlaps 50% across the line */
  z-index: 10;
}

.avatar-large {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background-color: #eef2ff;
  border: 2px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #334155;
  box-shadow: none;
}

.profile-details {
  flex: 1;
  padding-top: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.profile-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.icon-slot {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #475569;
}

.profile-name-text {
  font-size: 1.4rem;
  font-weight: 500;
  color: #0f172a;
  line-height: 1.25;
}

.profile-phone-text {
  font-size: 0.925rem;
  font-weight: 400;
  color: #475569;
}

.profile-role-text {
  font-size: 0.95rem;
  font-weight: 400;
  color: #64748b;
}

.profile-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  align-self: center;
  padding-top: 0.85rem;
}

.btn-wireframe {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 0.5rem 1.2rem;
  font-size: 0.9rem;
  font-family: inherit;
  font-weight: 500;
  color: #1e293b;
  box-shadow: none;
  cursor: pointer;
  transition: all 0.12s ease;
}

.btn-wireframe:hover {
  background-color: #f8fafc;
}

/* 3. Navigation Tabs (Pill Buttons) */
.wireframe-tabs {
  display: flex;
  gap: 0.65rem;
  margin-top: 2rem;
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

/* Modal Styling */
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-card {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  width: 90%;
  max-width: 520px;
  padding: 1.75rem;
  box-shadow: none;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: #0f172a;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #64748b;
}

.modal-subtitle {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0.5rem 0 1.25rem;
}

.roles-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-bottom: 1.5rem;
}

.role-option {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.85rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.15s ease;
}

.role-option:hover {
  border-color: #cbd5e1;
  background-color: #f8fafc;
}

.role-selected {
  border-color: #0f172a !important;
  background-color: #0f172a !important;
  color: #ffffff !important;
}

.role-option-info {
  display: flex;
  flex-direction: column;
}

.role-opt-name {
  font-weight: 600;
  font-size: 0.95rem;
}

.role-opt-title {
  font-size: 0.8rem;
  opacity: 0.85;
}

.check-mark-icon {
  color: #2563eb;
  flex-shrink: 0;
}

.role-selected .check-mark-icon {
  color: #ffffff;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
