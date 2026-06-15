import type { RouteRecordRaw } from 'vue-router'
import AuthLayout from '../layouts/AuthLayout.vue'
import BasicLayout from '../layouts/BasicLayout.vue'
import DashboardView from '../views/dashboard/DashboardView.vue'
import FamilyListView from '../views/families/FamilyListView.vue'
import FileListView from '../views/files/FileListView.vue'
import IngredientCatalogListView from '../views/ingredient-catalogs/IngredientCatalogListView.vue'
import IngredientListView from '../views/ingredients/IngredientListView.vue'
import LoginView from '../views/login/LoginView.vue'
import RecipeListView from '../views/recipes/RecipeListView.vue'
import ShoppingListView from '../views/shopping/ShoppingListView.vue'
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
      },
      {
        path: 'families',
        name: 'families',
        component: FamilyListView,
        meta: { requiresAuth: true, title: '家庭管理', permission: 'family:view' }
      },
      {
        path: 'ingredient-catalogs',
        name: 'ingredient-catalogs',
        component: IngredientCatalogListView,
        meta: {
          requiresAuth: true,
          title: '食材基础库',
          permission: 'ingredient-catalog:view'
        }
      },
      {
        path: 'ingredients',
        name: 'ingredients',
        component: IngredientListView,
        meta: { requiresAuth: true, title: '食材库存', permission: 'ingredient:view' }
      },
      {
        path: 'shopping-lists',
        name: 'shopping-lists',
        component: ShoppingListView,
        meta: { requiresAuth: true, title: '购物清单', permission: 'shopping:view' }
      },
      {
        path: 'files',
        name: 'files',
        component: FileListView,
        meta: { requiresAuth: true, title: '文件管理', permission: 'file:view' }
      }
    ]
  }
]
