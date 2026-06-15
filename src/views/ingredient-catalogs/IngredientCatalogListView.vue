<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, onMounted, reactive, ref } from 'vue'
import EmptyState from '../../components/common/EmptyState.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import StatusTag from '../../components/common/StatusTag.vue'
import { ADMIN_PERMISSIONS } from '../../constants/permissions'
import { ingredientCatalogService } from '../../services/ingredient-catalog.service'
import { useAuthStore } from '../../stores/auth'
import type {
  CreateIngredientCatalogPayload,
  IngredientCatalogDetail,
  IngredientCatalogListItem,
  IngredientCatalogQuery,
  IngredientCatalogStatus,
  UpdateIngredientCatalogPayload
} from '../../types/ingredient-catalog'
import { formatDateTime, formatEmpty } from '../../utils/format'
import IngredientCatalogFormDialog from './components/IngredientCatalogFormDialog.vue'

const authStore = useAuthStore()

const loading = ref(false)
const detailLoading = ref(false)
const submitLoading = ref(false)
const catalogs = ref<IngredientCatalogListItem[]>([])
const total = ref(0)
const selectedCatalog = ref<IngredientCatalogDetail | null>(null)
const detailVisible = ref(false)
const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const editingCatalog = ref<IngredientCatalogDetail | null>(null)

const queryForm = reactive({
  keyword: '',
  category: '',
  status: '' as '' | IngredientCatalogStatus
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

const canCreate = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.ingredientCatalogCreate))
const canUpdate = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.ingredientCatalogUpdate))
const canEnable = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.ingredientCatalogEnable))
const canDisable = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.ingredientCatalogDisable))

const categoryOptions = computed(() => {
  const categories = catalogs.value
    .map((item) => item.category)
    .filter((category): category is string => Boolean(category))
  return Array.from(new Set(categories))
})

function buildQuery(): IngredientCatalogQuery {
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: queryForm.keyword.trim() || undefined,
    category: queryForm.category.trim() || undefined,
    status: queryForm.status || undefined
  }
}

async function loadCatalogs() {
  loading.value = true
  try {
    const result = await ingredientCatalogService.getIngredientCatalogs(buildQuery())
    catalogs.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  void loadCatalogs()
}

function handleReset() {
  queryForm.keyword = ''
  queryForm.category = ''
  queryForm.status = ''
  pagination.page = 1
  void loadCatalogs()
}

async function openDetail(id: string) {
  detailVisible.value = true
  detailLoading.value = true
  try {
    selectedCatalog.value = await ingredientCatalogService.getIngredientCatalogDetail(id)
  } finally {
    detailLoading.value = false
  }
}

function openCreateDialog() {
  formMode.value = 'create'
  editingCatalog.value = null
  formVisible.value = true
}

async function openEditDialog(catalog: IngredientCatalogListItem | IngredientCatalogDetail) {
  formMode.value = 'edit'
  editingCatalog.value = await ingredientCatalogService.getIngredientCatalogDetail(catalog.id)
  formVisible.value = true
}

async function refreshAfterMutation(id?: string) {
  await loadCatalogs()
  if (id && selectedCatalog.value?.id === id) {
    selectedCatalog.value = await ingredientCatalogService.getIngredientCatalogDetail(id)
  }
}

function getErrorStatus(error: unknown) {
  return typeof error === 'object' && error !== null && 'response' in error
    ? (error as { response?: { status?: number } }).response?.status
    : undefined
}

async function submitForm(payload: CreateIngredientCatalogPayload | UpdateIngredientCatalogPayload) {
  submitLoading.value = true
  try {
    if (formMode.value === 'create') {
      await ingredientCatalogService.createIngredientCatalog(payload as CreateIngredientCatalogPayload)
      ElMessage.success('食材已新增')
      formVisible.value = false
      await loadCatalogs()
      return
    }

    if (!editingCatalog.value) {
      return
    }

    await ingredientCatalogService.updateIngredientCatalog(
      editingCatalog.value.id,
      payload as UpdateIngredientCatalogPayload
    )
    ElMessage.success('食材已更新')
    formVisible.value = false
    await refreshAfterMutation(editingCatalog.value.id)
  } catch (error) {
    if (getErrorStatus(error) === 409) {
      ElMessage.error('食材名称已存在')
    }
  } finally {
    submitLoading.value = false
  }
}

async function enableCatalog(catalog: IngredientCatalogListItem | IngredientCatalogDetail) {
  await ElMessageBox.confirm('确认启用该食材吗？', '启用食材', {
    type: 'warning',
    confirmButtonText: '启用',
    cancelButtonText: '取消'
  })
  await ingredientCatalogService.enableIngredientCatalog(catalog.id)
  ElMessage.success('食材已启用')
  await refreshAfterMutation(catalog.id)
}

async function disableCatalog(catalog: IngredientCatalogListItem | IngredientCatalogDetail) {
  await ElMessageBox.confirm(
    '停用后该食材不应继续作为平台默认推荐项，但不会影响用户已有库存数据。',
    '停用食材',
    {
      type: 'warning',
      confirmButtonText: '停用',
      cancelButtonText: '取消'
    }
  )
  await ingredientCatalogService.disableIngredientCatalog(catalog.id)
  ElMessage.success('食材已停用')
  await refreshAfterMutation(catalog.id)
}

function formatShelfLife(value?: number | null) {
  return value === undefined || value === null ? '-' : `${value} 天`
}

function formatAliases(aliases?: string[]) {
  return aliases?.length ? aliases.join('、') : '-'
}

onMounted(loadCatalogs)
</script>

<template>
  <section class="management-page">
    <PageHeader
      title="食材基础库"
      description="维护平台默认食材资料，不编辑用户家庭私人食材库存。"
    >
      <template #actions>
        <el-button v-if="canCreate" type="primary" @click="openCreateDialog">新增食材</el-button>
      </template>
    </PageHeader>

    <el-card class="filter-panel" shadow="never">
      <el-form :model="queryForm" label-position="top">
        <el-row :gutter="16">
          <el-col :xs="24" :md="8">
            <el-form-item label="关键词">
              <el-input v-model.trim="queryForm.keyword" placeholder="食材名称 / 别名" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="6">
            <el-form-item label="分类">
              <el-select
                v-model="queryForm.category"
                filterable
                allow-create
                clearable
                default-first-option
                placeholder="全部分类"
              >
                <el-option
                  v-for="category in categoryOptions"
                  :key="category"
                  :label="category"
                  :value="category"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
            <el-form-item label="状态">
              <el-select v-model="queryForm.status" placeholder="全部" clearable>
                <el-option label="已启用" value="enabled" />
                <el-option label="已停用" value="disabled" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5" class="filter-panel__actions">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card class="table-panel" shadow="never">
      <el-table v-loading="loading" :data="catalogs" row-key="id">
        <template #empty>
          <EmptyState title="暂无食材" description="可以新增平台默认食材资料。" />
        </template>

        <el-table-column prop="name" label="食材名称" min-width="140" />
        <el-table-column label="别名" min-width="180">
          <template #default="{ row }">
            <div v-if="row.aliases?.length" class="tag-list">
              <el-tag v-for="alias in row.aliases" :key="alias" effect="plain">{{ alias }}</el-tag>
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="120">
          <template #default="{ row }">{{ formatEmpty(row.category) }}</template>
        </el-table-column>
        <el-table-column label="默认单位" width="110">
          <template #default="{ row }">{{ formatEmpty(row.defaultUnit) }}</template>
        </el-table-column>
        <el-table-column label="默认保质期" width="120">
          <template #default="{ row }">{{ formatShelfLife(row.defaultShelfLife) }}</template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="90" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><StatusTag :value="row.status" kind="ingredientCatalog" /></template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="250">
          <template #default="{ row }">
            <el-button class="js-catalog-detail" link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button v-if="canUpdate" class="js-catalog-edit" link type="primary" @click="openEditDialog(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'disabled' && canEnable"
              class="js-catalog-enable"
              link
              type="success"
              @click="enableCatalog(row)"
            >
              启用
            </el-button>
            <el-button
              v-if="row.status === 'enabled' && canDisable"
              class="js-catalog-disable"
              link
              type="warning"
              @click="disableCatalog(row)"
            >
              停用
            </el-button>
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
        @current-change="loadCatalogs"
        @size-change="handleSearch"
      />
    </el-card>

    <el-drawer v-model="detailVisible" title="食材详情" size="520px">
      <div v-loading="detailLoading">
        <template v-if="selectedCatalog">
          <dl class="detail-list">
            <dt>食材名称</dt>
            <dd>{{ selectedCatalog.name }}</dd>
            <dt>别名</dt>
            <dd>{{ formatAliases(selectedCatalog.aliases) }}</dd>
            <dt>分类</dt>
            <dd>{{ formatEmpty(selectedCatalog.category) }}</dd>
            <dt>默认单位</dt>
            <dd>{{ formatEmpty(selectedCatalog.defaultUnit) }}</dd>
            <dt>默认保质期</dt>
            <dd>{{ formatShelfLife(selectedCatalog.defaultShelfLife) }}</dd>
            <dt>储存建议</dt>
            <dd>{{ formatEmpty(selectedCatalog.storageTip) }}</dd>
            <dt>排序</dt>
            <dd>{{ selectedCatalog.sortOrder }}</dd>
            <dt>状态</dt>
            <dd><StatusTag :value="selectedCatalog.status" kind="ingredientCatalog" /></dd>
            <dt>创建时间</dt>
            <dd>{{ formatDateTime(selectedCatalog.createdAt) }}</dd>
            <dt>更新时间</dt>
            <dd>{{ formatDateTime(selectedCatalog.updatedAt) }}</dd>
          </dl>

          <div class="drawer-actions">
            <el-button v-if="canUpdate" type="primary" plain @click="openEditDialog(selectedCatalog)">
              编辑食材
            </el-button>
            <el-button
              v-if="selectedCatalog.status === 'disabled' && canEnable"
              type="success"
              @click="enableCatalog(selectedCatalog)"
            >
              启用食材
            </el-button>
            <el-button
              v-if="selectedCatalog.status === 'enabled' && canDisable"
              type="warning"
              @click="disableCatalog(selectedCatalog)"
            >
              停用食材
            </el-button>
          </div>
        </template>
      </div>
    </el-drawer>

    <IngredientCatalogFormDialog
      v-model="formVisible"
      :mode="formMode"
      :detail="editingCatalog"
      :loading="submitLoading"
      @submit="submitForm"
    />
  </section>
</template>
