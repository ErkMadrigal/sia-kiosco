import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import TabsPage from '../views/TabsPage.vue';

// 👇 helper de sesión
import { isAuthenticated } from '@/services/auth';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: "/login",
    component: () => import("@/views/LoginPage.vue"),
    meta: { public: true } // 👈 ruta pública
  },
  {
    path: '/tabs/',
    component: TabsPage,
    meta: { requiresAuth: true }, // 👈 protegida
    children: [
      {
        path: '',
        redirect: '/tabs/tab1'
      },
      {
        path: 'tab1',
        component: () => import('@/views/Tab1Page.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'tab2',
        component: () => import('@/views/Tab2Page.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'tab3',
        component: () => import('@/views/Tab3Page.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});


// ======================================
// 🔒 GUARD GLOBAL DE AUTENTICACIÓN
// ======================================
router.beforeEach((to, from, next) => {
  const isPublic = to.meta.public === true;
  const loggedIn = isAuthenticated();

  // ❌ No autenticado y ruta protegida
  if (!isPublic && !loggedIn) {
    return next('/login');
  }

  // ✅ Ya autenticado y quiere ir a login
  if (to.path === '/login' && loggedIn) {
    return next('/tabs/tab1');
  }

  next();
});

export default router;
