import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../resources/2-user/1-home/DashboardView.vue'),
    meta: { title: 'Task' }
  },
  {
    path: '/tasks',
    name: 'tasks-list',
    component: () => import('../resources/2-user/2-tasks/TasksView.vue'),
    meta: { title: 'Tasks Explorer (បញ្ជីការងារ) - PlanFlow' }
  },
  {
    path: '/tasks/new',
    name: 'task-create',
    component: () => import('../resources/2-user/2-tasks/CreateTaskView.vue'),
    meta: { title: 'Create Task (បង្កើតការងារថ្មី) - PlanFlow' }
  },
  {
    path: '/tasks/:id',
    name: 'task-detail',
    component: () => import('../resources/2-user/2-tasks/TaskDetailView.vue'),
    props: true,
    meta: { title: 'Task Verification & Detail (ផ្ទៀងផ្ទាត់ទិន្នន័យការងារ) - PlanFlow' }
  },
  {
    path: '/projects',
    name: 'projects-list',
    component: () => import('../resources/2-user/4-project/ProjectsView.vue'),
    meta: { title: 'Projects Overview - PlanFlow' }
  },
  {
    path: '/projects/new',
    name: 'project-create',
    component: () => import('../resources/2-user/4-project/CreateProjectView.vue'),
    meta: { title: 'Create Project - PlanFlow' }
  },
  {
    path: '/projects/:id',
    name: 'project-detail',
    component: () => import('../resources/2-user/4-project/ProjectDetailView.vue'),
    props: true,
    meta: { title: 'Project Details - PlanFlow' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../resources/shared/NotFoundView.vue'),
    meta: { title: 'Page Not Found - PlanFlow' }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  }
});

router.afterEach((to) => {
  if (to.meta.title && typeof to.meta.title === 'string') {
    document.title = to.meta.title;
  }
});

export default router;
