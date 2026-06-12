<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'
import EmptyState from '../../components/common/EmptyState.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import StatusTag from '../../components/common/StatusTag.vue'
import { ingredientService } from '../../services/ingredient.service'
import type {
  AdminIngredientDetail,
  AdminIngredientListItem,
  AdminIngredientQuery,
  IngredientExpiryStatus
} from '../../types/ingredient'
import { formatDateTime, formatEmpty } from '../../utils/format'

const loading = ref(false)
const detailLoading = ref(false)
const ingredients = ref<AdminIngredientListItem[]>([])
const total = ref(0)
const selectedIngredient = ref<AdminIngredientDetail | null>(null)
const detailVisible = ref(false)

const queryForm = reactive({
  keyword: '',
  category: '',
  expiryStatus: '' as '' | IngredientExpiryStatus,
  familyId: '',
  userId: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

function buildQuery(): AdminIngredientQuery {
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: queryForm.keyword.trim() || undefined,
    category: queryForm.category.trim() || undefined,
    expiryStatus: queryForm.expiryStatus || undefined,
    familyId: queryForm.familyId.trim() || undefined,
    userId: queryForm.userId.trim() || undefined
  }
}

async function loadIngredients() {
  loading.value = true
  try {
    const result = await ingredientService.getIngredients(buildQuery())
    ingredients.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  void loadIngredients()
}

function handleReset() {
  queryForm.keyword = ''
  queryForm.category = ''
  queryForm.expiryStatus = ''
  queryForm.familyId = ''
  queryForm.userId = ''
  pagination.page = 1
  void loadIngredients()
}

async function openDetail(id: string) {
  detailVisible.value = true
  detailLoading.value = true
  try {
    selectedIngredient.value = await ingredientService.getIngredientDetail(id)
  } catch {
    ElMessage.error('食材不存在或已不可访问')
  } finally {
    detailLoading.value = false
  }
}

onMounted(loadIngredients)
</script>

<template>
  <section class="management-page">
    <PageHeader title="食材库存" description="查看用户和家庭维度的食材库存状态。" />

    <el-card class="filter-panel" shadow="never">
      <el-form :model="queryForm" label-position="top">
        <el-row :gutter="16">
          <el-col :xs="24" :md="6">
            <el-form-item label="关键词">
              <el-input v-model.trim="queryForm.keyword" placeholder="食材名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="分类">
              <el-input v-model.trim="queryForm.category" placeholder="分类" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="过期状态">
              <el-select v-model="queryForm.expiryStatus" placeholder="全部" clearable>
                <el-option label="正常" value="normal" />
                <el-option label="临期" value="expiring" />
                <el-option label="已过期" value="expired" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="家庭 ID">
              <el-input v-model.trim="queryForm.familyId" placeholder="familyId" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="用户 ID">
              <el-input v-model.trim="queryForm.userId" placeholder="userId" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="2" class="filter-panel__actions">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card class="table-panel" shadow="never">
      <el-table v-loading="loading" :data="ingredients" row-key="id">
        <template #empty>
          <EmptyState title="暂无食材" />
        </template>
        <el-table-column prop="name" label="食材名称" min-width="140" />
        <el-table-column label="家庭" min-width="140">
          <template #default="{ row }">{{ formatEmpty(row.familyName) }}</template>
        </el-table-column>
        <el-table-column label="Owner" min-width="120">
          <template #default="{ row }">{{ formatEmpty(row.ownerNickname) }}</template>
        </el-table-column>
        <el-table-column label="数量" width="90">
          <template #default="{ row }">{{ formatEmpty(row.quantity) }}</template>
        </el-table-column>
        <el-table-column label="单位" width="90">
          <template #default="{ row }">{{ formatEmpty(row.unit) }}</template>
        </el-table-column>
        <el-table-column label="分类" width="110">
          <template #default="{ row }">{{ formatEmpty(row.category) }}</template>
        </el-table-column>
        <el-table-column label="保质期" width="150">
          <template #default="{ row }">{{ formatDateTime(row.expiryDate) }}</template>
        </el-table-column>
        <el-table-column label="过期状态" width="110">
          <template #default="{ row }"><StatusTag :value="row.expiryStatus" kind="ingredient" /></template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="110">
          <template #default="{ row }">
            <el-button class="js-ingredient-detail" link type="primary" @click="openDetail(row.id)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        class="table-pagination"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        @current-change="loadIngredients"
        @size-change="handleSearch"
      />
    </el-card>

    <el-drawer v-model="detailVisible" title="食材详情" size="520px">
      <div v-loading="detailLoading">
        <template v-if="selectedIngredient">
          <dl class="detail-list">
            <dt>食材名称</dt>
            <dd>{{ formatEmpty(selectedIngredient.name) }}</dd>
            <dt>家庭</dt>
            <dd>{{ formatEmpty(selectedIngredient.family?.name || selectedIngredient.familyName) }}</dd>
            <dt>Owner</dt>
            <dd>{{ formatEmpty(selectedIngredient.owner?.nickname || selectedIngredient.ownerNickname) }}</dd>
            <dt>数量</dt>
            <dd>{{ formatEmpty(selectedIngredient.quantity) }}</dd>
            <dt>单位</dt>
            <dd>{{ formatEmpty(selectedIngredient.unit) }}</dd>
            <dt>分类</dt>
            <dd>{{ formatEmpty(selectedIngredient.category) }}</dd>
            <dt>保质期</dt>
            <dd>{{ formatDateTime(selectedIngredient.expiryDate) }}</dd>
            <dt>过期状态</dt>
            <dd><StatusTag :value="selectedIngredient.expiryStatus" kind="ingredient" /></dd>
            <dt>创建时间</dt>
            <dd>{{ formatDateTime(selectedIngredient.createdAt) }}</dd>
            <dt>更新时间</dt>
            <dd>{{ formatDateTime(selectedIngredient.updatedAt) }}</dd>
          </dl>
        </template>
      </div>
    </el-drawer>
  </section>
</template>
