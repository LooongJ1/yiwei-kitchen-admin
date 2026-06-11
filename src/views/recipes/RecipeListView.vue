<script setup lang="ts">
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { computed, onMounted, reactive, ref } from 'vue'
import EmptyState from '../../components/common/EmptyState.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import StatusTag from '../../components/common/StatusTag.vue'
import { ADMIN_PERMISSIONS } from '../../constants/permissions'
import { recipeService } from '../../services/recipe.service'
import { useAuthStore } from '../../stores/auth'
import type {
  AdminRecipeDetail,
  AdminRecipeListItem,
  AdminRecipeQuery,
  AdminRecipeStatus
} from '../../types/recipe'
import { formatDateTime, formatEmpty } from '../../utils/format'

const authStore = useAuthStore()

const loading = ref(false)
const detailLoading = ref(false)
const offlineLoading = ref(false)
const recipes = ref<AdminRecipeListItem[]>([])
const total = ref(0)
const selectedRecipe = ref<AdminRecipeDetail | null>(null)
const detailVisible = ref(false)
const offlineVisible = ref(false)
const offlineFormRef = ref<FormInstance>()
const targetRecipe = ref<AdminRecipeListItem | AdminRecipeDetail | null>(null)

const queryForm = reactive({
  keyword: '',
  status: '' as '' | AdminRecipeStatus,
  isFeatured: '' as '' | 'true' | 'false',
  createdRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

const offlineForm = reactive({
  reason: ''
})

const offlineRules: FormRules = {
  reason: [{ required: true, message: '请输入下架原因', trigger: 'blur' }]
}

const canFeature = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.recipeFeature))
const canOffline = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.recipeOffline))
const canRestore = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.recipeRestore))
const canDelete = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.recipeDelete))

function buildQuery(): AdminRecipeQuery {
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: queryForm.keyword.trim() || undefined,
    status: queryForm.status || undefined,
    isFeatured: queryForm.isFeatured === '' ? undefined : queryForm.isFeatured === 'true',
    createdFrom: queryForm.createdRange[0],
    createdTo: queryForm.createdRange[1]
  }
}

async function loadRecipes() {
  loading.value = true
  try {
    const result = await recipeService.getRecipes(buildQuery())
    recipes.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  void loadRecipes()
}

function handleReset() {
  queryForm.keyword = ''
  queryForm.status = ''
  queryForm.isFeatured = ''
  queryForm.createdRange = []
  pagination.page = 1
  void loadRecipes()
}

async function openDetail(id: string) {
  detailVisible.value = true
  detailLoading.value = true
  try {
    selectedRecipe.value = await recipeService.getRecipeDetail(id)
  } finally {
    detailLoading.value = false
  }
}

async function refreshAfterMutation(id?: string) {
  await loadRecipes()
  const detailId = id || selectedRecipe.value?.id
  if (detailId && selectedRecipe.value?.id === detailId) {
    selectedRecipe.value = await recipeService.getRecipeDetail(detailId)
  }
}

async function toggleFeature(recipe: AdminRecipeListItem | AdminRecipeDetail) {
  const action = recipe.isFeatured ? '取消推荐' : '推荐'
  await ElMessageBox.confirm(`确认${action}该菜谱吗？`, `${action}菜谱`, {
    type: 'warning',
    confirmButtonText: action,
    cancelButtonText: '取消'
  })
  if (recipe.isFeatured) {
    await recipeService.unfeatureRecipe(recipe.id)
  } else {
    await recipeService.featureRecipe(recipe.id)
  }
  ElMessage.success(`已${action}`)
  await refreshAfterMutation(recipe.id)
}

function openOfflineDialog(recipe: AdminRecipeListItem | AdminRecipeDetail) {
  targetRecipe.value = recipe
  offlineForm.reason = ''
  offlineVisible.value = true
}

async function submitOffline() {
  const valid = await offlineFormRef.value?.validate().catch(() => false)
  if (!valid || !targetRecipe.value) {
    return
  }

  offlineLoading.value = true
  try {
    await recipeService.offlineRecipe(targetRecipe.value.id, offlineForm.reason.trim())
    ElMessage.success('菜谱已下架')
    offlineVisible.value = false
    await refreshAfterMutation(targetRecipe.value.id)
  } finally {
    offlineLoading.value = false
  }
}

async function restoreRecipe(recipe: AdminRecipeListItem | AdminRecipeDetail) {
  await ElMessageBox.confirm('确认恢复该菜谱吗？', '恢复菜谱', {
    type: 'warning',
    confirmButtonText: '恢复',
    cancelButtonText: '取消'
  })
  await recipeService.restoreRecipe(recipe.id)
  ElMessage.success('菜谱已恢复')
  await refreshAfterMutation(recipe.id)
}

async function deleteRecipe(recipe: AdminRecipeListItem | AdminRecipeDetail) {
  await ElMessageBox.confirm('软删除后不会物理删除菜谱内容，确认继续吗？', '软删除菜谱', {
    type: 'error',
    confirmButtonText: '软删除',
    cancelButtonText: '取消'
  })
  await recipeService.deleteRecipe(recipe.id)
  ElMessage.success('菜谱已软删除')
  await refreshAfterMutation(recipe.id)
}

onMounted(loadRecipes)
</script>

<template>
  <section class="management-page">
    <PageHeader title="菜谱管理" description="管理菜谱推荐、下架、恢复和软删除状态。" />

    <el-card class="filter-panel" shadow="never">
      <el-form :model="queryForm" label-position="top">
        <el-row :gutter="16">
          <el-col :xs="24" :md="7">
            <el-form-item label="关键词">
              <el-input v-model.trim="queryForm.keyword" placeholder="菜谱名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
            <el-form-item label="状态">
              <el-select v-model="queryForm.status" placeholder="全部" clearable>
                <el-option label="草稿" value="draft" />
                <el-option label="已发布" value="published" />
                <el-option label="已隐藏" value="hidden" />
                <el-option label="已下架" value="offline" />
                <el-option label="已删除" value="deleted" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="推荐">
              <el-select v-model="queryForm.isFeatured" placeholder="全部" clearable>
                <el-option label="是" value="true" />
                <el-option label="否" value="false" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="6">
            <el-form-item label="创建时间">
              <el-date-picker
                v-model="queryForm.createdRange"
                type="daterange"
                value-format="YYYY-MM-DD"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              />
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
      <el-table v-loading="loading" :data="recipes" row-key="id">
        <template #empty>
          <EmptyState title="暂无菜谱" />
        </template>
        <el-table-column label="封面" width="92">
          <template #default="{ row }">
            <el-image v-if="row.coverUrl" class="recipe-cover" :src="row.coverUrl" fit="cover">
              <template #error><span class="recipe-cover recipe-cover--empty">无图</span></template>
            </el-image>
            <span v-else class="recipe-cover recipe-cover--empty">无图</span>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="菜谱名称" min-width="180" />
        <el-table-column label="创建人" min-width="120">
          <template #default="{ row }">{{ formatEmpty(row.creatorNickname) }}</template>
        </el-table-column>
        <el-table-column label="家庭" min-width="120">
          <template #default="{ row }">{{ formatEmpty(row.familyName) }}</template>
        </el-table-column>
        <el-table-column label="分类" width="100">
          <template #default="{ row }">{{ formatEmpty(row.category) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><StatusTag :value="row.status" kind="recipe" /></template>
        </el-table-column>
        <el-table-column label="推荐" width="90">
          <template #default="{ row }">
            <el-tag :type="row.isFeatured ? 'success' : 'info'" effect="light">
              {{ row.isFeatured ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="300">
          <template #default="{ row }">
            <el-button class="js-recipe-detail" link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button v-if="canFeature" class="js-recipe-feature" link type="primary" @click="toggleFeature(row)">
              {{ row.isFeatured ? '取消推荐' : '推荐' }}
            </el-button>
            <el-button
              v-if="!['offline', 'deleted'].includes(row.status) && canOffline"
              class="js-recipe-offline"
              link
              type="warning"
              @click="openOfflineDialog(row)"
            >
              下架
            </el-button>
            <el-button
              v-if="['offline', 'deleted'].includes(row.status) && canRestore"
              class="js-recipe-restore"
              link
              type="warning"
              @click="restoreRecipe(row)"
            >
              恢复
            </el-button>
            <el-button
              v-if="row.status !== 'deleted' && canDelete"
              class="js-recipe-delete"
              link
              type="danger"
              @click="deleteRecipe(row)"
            >
              软删除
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
        @current-change="loadRecipes"
        @size-change="handleSearch"
      />
    </el-card>

    <el-drawer v-model="detailVisible" title="菜谱详情" size="620px">
      <div v-loading="detailLoading">
        <template v-if="selectedRecipe">
          <dl class="detail-list">
            <dt>菜谱名称</dt>
            <dd>{{ selectedRecipe.title }}</dd>
            <dt>创建人</dt>
            <dd>{{ formatEmpty(selectedRecipe.creator?.nickname || selectedRecipe.creatorNickname) }}</dd>
            <dt>家庭</dt>
            <dd>{{ formatEmpty(selectedRecipe.family?.name || selectedRecipe.familyName) }}</dd>
            <dt>状态</dt>
            <dd><StatusTag :value="selectedRecipe.status" kind="recipe" /></dd>
            <dt>推荐</dt>
            <dd>{{ selectedRecipe.isFeatured ? '是' : '否' }}</dd>
            <dt>下架原因</dt>
            <dd>{{ formatEmpty(selectedRecipe.offlineReason) }}</dd>
            <dt>下架时间</dt>
            <dd>{{ formatDateTime(selectedRecipe.offlineAt) }}</dd>
            <dt>备注</dt>
            <dd>{{ formatEmpty(selectedRecipe.notes) }}</dd>
          </dl>

          <h3 class="detail-section-title">用料</h3>
          <el-empty v-if="!selectedRecipe.ingredients?.length" description="暂无用料" />
          <div v-else class="detail-stack">
            <div v-for="ingredient in selectedRecipe.ingredients" :key="ingredient.id || ingredient.name" class="detail-row">
              <span>{{ ingredient.name || '-' }}</span>
              <span>{{ formatEmpty(ingredient.amount) }} {{ formatEmpty(ingredient.unit) }}</span>
            </div>
          </div>

          <h3 class="detail-section-title">步骤</h3>
          <el-empty v-if="!selectedRecipe.steps?.length" description="暂无步骤" />
          <div v-else class="detail-stack">
            <div v-for="step in selectedRecipe.steps" :key="step.id || step.stepOrder" class="detail-step">
              <strong>{{ step.stepOrder || '-' }}</strong>
              <span>{{ step.text || '-' }}</span>
            </div>
          </div>

          <div class="drawer-actions">
            <el-button v-if="canFeature" class="js-recipe-feature" type="primary" plain @click="toggleFeature(selectedRecipe)">
              {{ selectedRecipe.isFeatured ? '取消推荐' : '推荐菜谱' }}
            </el-button>
            <el-button
              v-if="!['offline', 'deleted'].includes(selectedRecipe.status) && canOffline"
              class="js-recipe-offline"
              type="warning"
              @click="openOfflineDialog(selectedRecipe)"
            >
              下架菜谱
            </el-button>
            <el-button
              v-if="['offline', 'deleted'].includes(selectedRecipe.status) && canRestore"
              class="js-recipe-restore"
              type="warning"
              @click="restoreRecipe(selectedRecipe)"
            >
              恢复菜谱
            </el-button>
            <el-button
              v-if="selectedRecipe.status !== 'deleted' && canDelete"
              class="js-recipe-delete"
              type="danger"
              @click="deleteRecipe(selectedRecipe)"
            >
              软删除
            </el-button>
          </div>
        </template>
      </div>
    </el-drawer>

    <el-dialog v-model="offlineVisible" title="下架菜谱" width="420px">
      <el-form ref="offlineFormRef" :model="offlineForm" :rules="offlineRules" label-position="top">
        <el-form-item label="下架原因" prop="reason">
          <el-input
            v-model.trim="offlineForm.reason"
            type="textarea"
            :rows="4"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="offlineVisible = false">取消</el-button>
        <el-button type="warning" :loading="offlineLoading" @click="submitOffline">确认下架</el-button>
      </template>
    </el-dialog>
  </section>
</template>
