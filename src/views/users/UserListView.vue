<script setup lang="ts">
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { computed, onMounted, reactive, ref } from 'vue'
import EmptyState from '../../components/common/EmptyState.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import StatusTag from '../../components/common/StatusTag.vue'
import { ADMIN_PERMISSIONS } from '../../constants/permissions'
import { userService } from '../../services/user.service'
import { useAuthStore } from '../../stores/auth'
import type { AdminUserDetail, AdminUserListItem, AdminUserQuery, AdminUserStatus } from '../../types/user'
import { formatDateTime, formatEmpty } from '../../utils/format'

const authStore = useAuthStore()

const loading = ref(false)
const detailLoading = ref(false)
const disableLoading = ref(false)
const users = ref<AdminUserListItem[]>([])
const total = ref(0)
const selectedUser = ref<AdminUserDetail | null>(null)
const detailVisible = ref(false)
const disableVisible = ref(false)
const disableFormRef = ref<FormInstance>()
const targetUser = ref<AdminUserListItem | AdminUserDetail | null>(null)

const queryForm = reactive({
  keyword: '',
  status: '' as '' | AdminUserStatus,
  createdRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

const disableForm = reactive({
  reason: ''
})

const disableRules: FormRules = {
  reason: [{ required: true, message: '请输入禁用原因', trigger: 'blur' }]
}

const canDisable = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.userDisable))
const canRestore = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.userRestore))

function buildQuery(): AdminUserQuery {
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: queryForm.keyword.trim() || undefined,
    status: queryForm.status || undefined,
    createdFrom: queryForm.createdRange[0],
    createdTo: queryForm.createdRange[1]
  }
}

async function loadUsers() {
  loading.value = true
  try {
    const result = await userService.getUsers(buildQuery())
    users.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  void loadUsers()
}

function handleReset() {
  queryForm.keyword = ''
  queryForm.status = ''
  queryForm.createdRange = []
  pagination.page = 1
  void loadUsers()
}

async function openDetail(id: string) {
  detailVisible.value = true
  detailLoading.value = true
  try {
    selectedUser.value = await userService.getUserDetail(id)
  } finally {
    detailLoading.value = false
  }
}

function openDisableDialog(user: AdminUserListItem | AdminUserDetail) {
  targetUser.value = user
  disableForm.reason = ''
  disableVisible.value = true
}

async function submitDisable() {
  const valid = await disableFormRef.value?.validate().catch(() => false)
  if (!valid || !targetUser.value) {
    return
  }

  disableLoading.value = true
  try {
    await userService.disableUser(targetUser.value.id, disableForm.reason.trim())
    ElMessage.success('用户已禁用')
    disableVisible.value = false
    await loadUsers()
    if (selectedUser.value?.id === targetUser.value.id) {
      selectedUser.value = await userService.getUserDetail(targetUser.value.id)
    }
  } finally {
    disableLoading.value = false
  }
}

async function restoreUser(user: AdminUserListItem | AdminUserDetail) {
  await ElMessageBox.confirm('确认恢复该用户吗？', '恢复用户', {
    type: 'warning',
    confirmButtonText: '恢复',
    cancelButtonText: '取消'
  })
  await userService.restoreUser(user.id)
  ElMessage.success('用户已恢复')
  await loadUsers()
  if (selectedUser.value?.id === user.id) {
    selectedUser.value = await userService.getUserDetail(user.id)
  }
}

onMounted(loadUsers)
</script>

<template>
  <section class="management-page">
    <PageHeader title="用户管理" description="查看用户状态，按需禁用或恢复账号。" />

    <el-card class="filter-panel" shadow="never">
      <el-form :model="queryForm" label-position="top">
        <el-row :gutter="16">
          <el-col :xs="24" :md="8">
            <el-form-item label="关键词">
              <el-input v-model.trim="queryForm.keyword" placeholder="昵称 / 登录标识" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
            <el-form-item label="状态">
              <el-select v-model="queryForm.status" placeholder="全部" clearable>
                <el-option label="正常" value="active" />
                <el-option label="已禁用" value="disabled" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="7">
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
          <el-col :xs="24" :md="4" class="filter-panel__actions">
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card class="table-panel" shadow="never">
      <el-table v-loading="loading" :data="users" row-key="id">
        <template #empty>
          <EmptyState title="暂无用户" />
        </template>
        <el-table-column label="昵称" min-width="140">
          <template #default="{ row }">{{ formatEmpty(row.nickname) }}</template>
        </el-table-column>
        <el-table-column label="登录标识" min-width="180">
          <template #default="{ row }">{{ formatEmpty(row.loginIdentifier) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><StatusTag :value="row.status" kind="user" /></template>
        </el-table-column>
        <el-table-column prop="familyCount" label="家庭数量" width="100" />
        <el-table-column prop="recipeCount" label="菜谱数量" width="100" />
        <el-table-column label="注册时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="最近登录" width="170">
          <template #default="{ row }">{{ formatDateTime(row.lastLoginAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="220">
          <template #default="{ row }">
            <el-button class="js-user-detail" link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button
              v-if="row.status === 'active' && canDisable"
              class="js-user-disable"
              link
              type="danger"
              @click="openDisableDialog(row)"
            >
              禁用
            </el-button>
            <el-button
              v-if="row.status === 'disabled' && canRestore"
              class="js-user-restore"
              link
              type="warning"
              @click="restoreUser(row)"
            >
              恢复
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
        @current-change="loadUsers"
        @size-change="handleSearch"
      />
    </el-card>

    <el-drawer v-model="detailVisible" title="用户详情" size="520px">
      <div v-loading="detailLoading">
        <template v-if="selectedUser">
          <dl class="detail-list">
            <dt>昵称</dt>
            <dd>{{ formatEmpty(selectedUser.nickname) }}</dd>
            <dt>登录标识</dt>
            <dd>{{ formatEmpty(selectedUser.loginIdentifier) }}</dd>
            <dt>状态</dt>
            <dd><StatusTag :value="selectedUser.status" kind="user" /></dd>
            <dt>注册时间</dt>
            <dd>{{ formatDateTime(selectedUser.createdAt) }}</dd>
            <dt>禁用原因</dt>
            <dd>{{ formatEmpty(selectedUser.disabledReason) }}</dd>
            <dt>禁用时间</dt>
            <dd>{{ formatDateTime(selectedUser.disabledAt) }}</dd>
          </dl>

          <h3 class="detail-section-title">家庭摘要</h3>
          <el-empty v-if="!selectedUser.families?.length" description="暂无家庭" />
          <el-tag v-for="family in selectedUser.families" v-else :key="family.id" class="detail-tag">
            {{ family.name }} {{ family.role ? ` / ${family.role}` : '' }}
          </el-tag>

          <h3 class="detail-section-title">菜谱摘要</h3>
          <el-empty v-if="!selectedUser.recipes?.length" description="暂无菜谱" />
          <div v-else class="detail-stack">
            <div v-for="recipe in selectedUser.recipes" :key="recipe.id" class="detail-row">
              <span>{{ recipe.title }}</span>
              <StatusTag :value="recipe.status" kind="recipe" />
            </div>
          </div>

          <div class="drawer-actions">
            <el-button
              v-if="selectedUser.status === 'active' && canDisable"
              class="js-user-disable"
              type="danger"
              @click="openDisableDialog(selectedUser)"
            >
              禁用用户
            </el-button>
            <el-button
              v-if="selectedUser.status === 'disabled' && canRestore"
              class="js-user-restore"
              type="warning"
              @click="restoreUser(selectedUser)"
            >
              恢复用户
            </el-button>
          </div>
        </template>
      </div>
    </el-drawer>

    <el-dialog v-model="disableVisible" title="禁用用户" width="420px">
      <el-form ref="disableFormRef" :model="disableForm" :rules="disableRules" label-position="top">
        <el-form-item label="禁用原因" prop="reason">
          <el-input
            v-model.trim="disableForm.reason"
            type="textarea"
            :rows="4"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="disableVisible = false">取消</el-button>
        <el-button type="danger" :loading="disableLoading" @click="submitDisable">确认禁用</el-button>
      </template>
    </el-dialog>
  </section>
</template>
