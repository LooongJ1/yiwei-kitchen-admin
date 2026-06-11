import type { RouteRecordRaw } from 'vue-router'
import AuthLayout from '../layouts/AuthLayout.vue'
import BasicLayout from '../layouts/BasicLayout.vue'
import DashboardView from '../views/dashboard/DashboardView.vue'
import LoginView from '../views/login/LoginView.vue'
import RecipeListView from '../views/recipes/RecipeListView.vue'
import UserListView from '../views/users/UserListView.vue'

export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: AuthLayout,
    meta: { guestOnly: true, title: '管理员登录' },
    children: [
      {
        path: '',
        name: 'login',
        component: LoginView,
        meta: { guestOnly: true, title: '管理员登录' }
      }
    ]
  },
  {
    path: '/',
    component: BasicLayout,
    meta: { requiresAuth: true, title: '工作台' },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: DashboardView,
        meta: { requiresAuth: true, title: '工作台' }
      },
      {
        path: 'users',
        name: 'users',
        component: UserListView,
        meta: { requiresAuth: true, title: '用户管理', permission: 'user:view' }
      },
      {
        path: 'recipes',
        name: 'recipes',
        component: RecipeListView,
        meta: { requiresAuth: true, title: '菜谱管理', permission: 'recipe:view' }
      }
    ]
  }
]
