import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const CATALOG_READ_ROLES = ['super_admin', 'admin', 'pharmacist', 'nda_officer', 'nda_reviewer'];
const CATALOG_ADMIN_ROLES = ['super_admin', 'admin'];
const CATALOG_REVIEW_ROLES = [...CATALOG_ADMIN_ROLES, 'nda_reviewer'];

const routes = [
  {
    path: '/',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { guest: true },
  },
  {
    path: '/privacy',
    name: 'PrivacyPolicy',
    component: () => import('@/pages/privacy/PrivacyPolicy.vue'),
    alias: ['/privacy-policy', '/uganda-dpa-2021'],
  },
  {
    path: '/catalog/register',
    name: 'CatalogRegister',
    component: () => import('@/components/layout/AppLayout.vue'),
    meta: { requiresAuth: true, roles: CATALOG_REVIEW_ROLES },
    children: [
      { path: '', name: 'CatalogRegisterContent', component: () => import('@/views/DrugRegistration.vue') },
    ],
  },
  {
    path: '/admin',
    name: 'Layout',
    component: () => import('@/components/layout/AppLayout.vue'),
    redirect: '/admin/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin', 'finance_officer'] },
      },
      {
        path: 'drug-catalog',
        name: 'DrugCatalog',
        component: () => import('@/views/DrugCatalog.vue'),
        alias: ['/drug-catalog'],
        meta: { requiresAuth: true, roles: CATALOG_READ_ROLES },
      },
      {
        path: 'drug-registration',
        name: 'DrugRegistration',
        component: () => import('@/views/DrugRegistration.vue'),
        alias: ['catalog/register'],
        meta: { requiresAuth: true, roles: CATALOG_REVIEW_ROLES },
      },
      {
        path: 'catalog/register',
        name: 'CatalogRegisterAdmin',
        component: () => import('@/views/DrugRegistration.vue'),
        meta: { requiresAuth: true, roles: CATALOG_REVIEW_ROLES },
      },
      {
        path: 'governance',
        name: 'Governance',
        component: () => import('@/views/Governance.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin'] },
      },
      {
        path: 'personal-subscriptions',
        name: 'PersonalSubscriptions',
        component: () => import('@/views/PersonalSubscriptions.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin', 'finance_officer'] },
      },
      {
        path: 'tenants',
        name: 'Tenants',
        component: () => import('@/views/Tenants.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin'] },
      },
      {
        path: 'institutions',
        name: 'Institutions',
        component: () => import('@/views/Institutions.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin'] },
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/Users.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin'] },
      },
      {
        path: 'audit',
        name: 'Audit',
        component: () => import('@/views/Audit.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin'] },
      },
      {
        path: 'telemetry',
        name: 'Telemetry',
        component: () => import('@/views/Telemetry.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin', 'university_staff'] },
      },
      {
        path: 'assessment',
        name: 'AssessmentDashboard',
        component: () => import('@/views/AssessmentDashboard.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin', 'instructor', 'university_staff'] },
      },
      {
        path: 'technique-monitor',
        name: 'TechniqueMonitor',
        component: () => import('@/views/TechniqueMonitor.vue'),
        meta: { requiresAuth: true, roles: ['super_admin', 'admin', 'instructor', 'university_staff'] },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/admin/dashboard',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
  const requiredRoles = to.matched.flatMap((record) => record.meta.roles || []);
  const hasRole = !requiredRoles.length || requiredRoles.includes(authStore.user?.role);

  if (requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } });
  } else if (requiresAuth && !hasRole) {
    next({ name: 'Dashboard' });
  } else if (to.matched.some((record) => record.meta.guest) && authStore.isAuthenticated) {
    next({ name: 'Dashboard' });
  } else {
    next();
  }
});

export default router;