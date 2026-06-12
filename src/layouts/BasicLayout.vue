<script setup lang="ts">
import {
  DataAnalysis,
  Document,
  Files,
  FolderOpened,
  Goods,
  List,
  Notebook,
  User
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ADMIN_PERMISSIONS } from '../constants/permissions'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const admin = computed(() => authStore.admin)
const activeMenu = computed(() => String(route.name || 'dashboard'))
const pageTitle = computed(() => String(route.meta.title || '工作台'))

const enabledMenus = computed(() =>
  [
    { label: 'Dashboard', name: 'dashboard', icon: DataAnalysis, permission: ADMIN_PERMISSIONS.dashboardView },
    { label: '用户管理', name: 'users', icon: User, permission: ADMIN_PERMISSIONS.userView },
    { label: '菜谱管理', name: 'recipes', icon: Notebook, permission: ADMIN_PERMISSIONS.recipeView },
    { label: '家庭管理', name: 'families', icon: FolderOpened, permission: ADMIN_PERMISSIONS.familyView },
    { label: '食材库存', name: 'ingredients', icon: Goods, permission: ADMIN_PERMISSIONS.ingredientView },
    { label: '购物清单', name: 'shopping-lists', icon: List, permission: ADMIN_PERMISSIONS.shoppingView },
    { label: '文件管理', name: 'files', icon: Files, permission: ADMIN_PERMISSIONS.fileView }
  ].filter((item) => authStore.hasPermission(item.permission))
)

const pendingMenus = [{ label: '操作日志', icon: Document }]

function showPending() {
  ElMessage.info('该模块将在后续阶段开发')
}

async function handleLogout() {
  await authStore.logout()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <el-container class="admin-shell">
    <el-aside class="admin-shell__aside" width="232px">
      <div class="admin-shell__brand">
        <span class="admin-shell__brand-mark">味</span>
        <span>一味厨房管理端</span>
      </div>

      <el-menu class="admin-shell__menu" :default-active="activeMenu">
        <el-menu-item
          v-for="item in enabledMenus"
          :key="item.name"
          :index="item.name"
          @click="router.push({ name: item.name })"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </el-menu-item>

        <el-menu-item v-for="item in pendingMenus" :key="item.label" :index="item.label" @click="showPending">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
          <span class="admin-shell__pending">后续</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="admin-shell__header" height="64px">
        <div>
          <div class="admin-shell__page-title">{{ pageTitle }}</div>
          <div class="admin-shell__page-subtitle">真实数据来自 /api/admin</div>
        </div>

        <div class="admin-shell__account">
          <div class="admin-shell__account-text">
            <strong>{{ admin?.displayName || '管理员' }}</strong>
            <span>{{ admin?.roleCode || '-' }}</span>
          </div>
          <el-button type="primary" plain @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>

      <el-main class="admin-shell__main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>
