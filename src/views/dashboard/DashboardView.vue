<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'
import { computed, onMounted, ref } from 'vue'
import { authService } from '../../services/auth.service'
import type { AdminDashboardSummary } from '../../types/admin'

const loading = ref(false)
const errorMessage = ref('')
const summary = ref<AdminDashboardSummary | null>(null)

const cards = computed(() => {
  const data = summary.value
  return [
    { label: '用户总数', value: data?.totalUsers ?? 0 },
    { label: '今日新增用户', value: data?.todayNewUsers ?? 0 },
    { label: '家庭总数', value: data?.totalFamilies ?? 0 },
    { label: '菜谱总数', value: data?.totalRecipes ?? 0 },
    { label: '今日新增菜谱', value: data?.todayNewRecipes ?? 0 },
    { label: '食材库存总数', value: data?.totalIngredients ?? 0 },
    { label: '购物清单总数', value: data?.totalShoppingLists ?? 0 },
    { label: '文件数量', value: data?.totalFiles ?? 0 }
  ]
})

async function loadSummary() {
  loading.value = true
  errorMessage.value = ''

  try {
    summary.value = await authService.getDashboardSummary()
  } catch {
    errorMessage.value = '工作台数据加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(loadSummary)
</script>

<template>
  <section class="dashboard-view">
    <div class="dashboard-view__heading">
      <div>
        <h1>工作台</h1>
        <p>平台核心数据概览</p>
      </div>
      <el-button :icon="Refresh" :loading="loading" @click="loadSummary">刷新</el-button>
    </div>

    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      show-icon
      :closable="false"
      class="dashboard-view__alert"
    >
      <template #default>
        <el-button size="small" type="danger" plain @click="loadSummary">重试</el-button>
      </template>
    </el-alert>

    <el-row v-loading="loading" :gutter="16">
      <el-col v-for="card in cards" :key="card.label" :xs="24" :sm="12" :lg="6">
        <el-card class="summary-card" shadow="never">
          <span>{{ card.label }}</span>
          <strong>{{ card.value }}</strong>
        </el-card>
      </el-col>
    </el-row>
  </section>
</template>
