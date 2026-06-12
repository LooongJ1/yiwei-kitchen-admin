<script setup lang="ts">
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { computed, onMounted, reactive, ref } from 'vue'
import EmptyState from '../../components/common/EmptyState.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import StatusTag from '../../components/common/StatusTag.vue'
import { ADMIN_PERMISSIONS } from '../../constants/permissions'
import { fileService } from '../../services/file.service'
import { useAuthStore } from '../../stores/auth'
import type { AdminFileDetail, AdminFileListItem, AdminFileQuery } from '../../types/file'
import { formatDateTime, formatEmpty, formatFileSize } from '../../utils/format'

const authStore = useAuthStore()

const loading = ref(false)
const detailLoading = ref(false)
const markLoading = ref(false)
const files = ref<AdminFileListItem[]>([])
const total = ref(0)
const selectedFile = ref<AdminFileDetail | null>(null)
const targetFile = ref<AdminFileListItem | AdminFileDetail | null>(null)
const detailVisible = ref(false)
const markVisible = ref(false)
const markFormRef = ref<FormInstance>()

const apiBaseUrl = String(import.meta.env.VITE_API_BASE_URL || '')
const fileOrigin = apiBaseUrl.replace(/\/api\/?$/, '')

const canMark = computed(() => authStore.hasPermission(ADMIN_PERMISSIONS.fileMark))

const queryForm = reactive({
  keyword: '',
  mimeType: '',
  businessType: '',
  userId: '',
  isAbnormal: '' as '' | 'true' | 'false',
  createdRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

const markForm = reactive({
  reason: ''
})

const markRules: FormRules = {
  reason: [{ required: true, message: '请输入异常原因', trigger: 'blur' }]
}

function buildQuery(): AdminFileQuery {
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: queryForm.keyword.trim() || undefined,
    mimeType: queryForm.mimeType.trim() || undefined,
    businessType: queryForm.businessType.trim() || undefined,
    userId: queryForm.userId.trim() || undefined,
    isAbnormal: queryForm.isAbnormal === '' ? undefined : queryForm.isAbnormal === 'true',
    createdFrom: queryForm.createdRange[0],
    createdTo: queryForm.createdRange[1]
  }
}

function isImage(file: AdminFileListItem | AdminFileDetail) {
  return Boolean(file.mimeType?.startsWith('image/'))
}

function resolveFileUrl(url?: string | null) {
  if (!url) {
    return ''
  }
  if (/^https?:\/\//i.test(url)) {
    return url
  }
  if (url.startsWith('/')) {
    return `${fileOrigin}${url}`
  }
  return url
}

async function loadFiles() {
  loading.value = true
  try {
    const result = await fileService.getFiles(buildQuery())
    files.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  void loadFiles()
}

function handleReset() {
  queryForm.keyword = ''
  queryForm.mimeType = ''
  queryForm.businessType = ''
  queryForm.userId = ''
  queryForm.isAbnormal = ''
  queryForm.createdRange = []
  pagination.page = 1
  void loadFiles()
}

async function openDetail(id: string) {
  detailVisible.value = true
  detailLoading.value = true
  try {
    selectedFile.value = await fileService.getFileDetail(id)
  } catch {
    ElMessage.error('文件不存在或已不可访问')
  } finally {
    detailLoading.value = false
  }
}

function openMarkDialog(file: AdminFileListItem | AdminFileDetail) {
  targetFile.value = file
  markForm.reason = ''
  markVisible.value = true
}

async function submitMarkAbnormal() {
  const valid = await markFormRef.value?.validate().catch(() => false)
  if (!valid || !targetFile.value) {
    return
  }

  markLoading.value = true
  try {
    await fileService.markFileAbnormal(targetFile.value.id, markForm.reason.trim())
    ElMessage.success('文件已标记异常')
    markVisible.value = false
    await loadFiles()
    if (selectedFile.value?.id === targetFile.value.id) {
      selectedFile.value = await fileService.getFileDetail(targetFile.value.id)
    }
  } finally {
    markLoading.value = false
  }
}

onMounted(loadFiles)
</script>

<template>
  <section class="management-page">
    <PageHeader title="文件管理" description="查看文件资源并标记异常文件，不执行删除或清理。" />

    <el-card class="filter-panel" shadow="never">
      <el-form :model="queryForm" label-position="top">
        <el-row :gutter="16">
          <el-col :xs="24" :md="5">
            <el-form-item label="关键词">
              <el-input v-model.trim="queryForm.keyword" placeholder="URL / 上传人" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="MIME 类型">
              <el-input v-model.trim="queryForm.mimeType" placeholder="image/png" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="业务类型">
              <el-input v-model.trim="queryForm.businessType" placeholder="businessType" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="用户 ID">
              <el-input v-model.trim="queryForm.userId" placeholder="userId" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="4">
            <el-form-item label="异常状态">
              <el-select v-model="queryForm.isAbnormal" placeholder="全部" clearable>
                <el-option label="是" value="true" />
                <el-option label="否" value="false" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
            <el-form-item label="上传时间">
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
      <el-table v-loading="loading" :data="files" row-key="id">
        <template #empty>
          <EmptyState title="暂无文件" />
        </template>
        <el-table-column label="预览" width="92">
          <template #default="{ row }">
            <el-image
              v-if="isImage(row)"
              class="file-thumb"
              :src="resolveFileUrl(row.url)"
              fit="cover"
              :preview-src-list="[resolveFileUrl(row.url)]"
              preview-teleported
            >
              <template #error><span class="file-thumb file-thumb--empty">图片</span></template>
            </el-image>
            <span v-else class="file-thumb file-thumb--empty">文件</span>
          </template>
        </el-table-column>
        <el-table-column label="URL" min-width="220">
          <template #default="{ row }">{{ formatEmpty(row.url) }}</template>
        </el-table-column>
        <el-table-column label="MIME 类型" min-width="130">
          <template #default="{ row }">{{ formatEmpty(row.mimeType) }}</template>
        </el-table-column>
        <el-table-column label="大小" width="100">
          <template #default="{ row }">{{ formatFileSize(row.size) }}</template>
        </el-table-column>
        <el-table-column label="上传人" min-width="120">
          <template #default="{ row }">{{ formatEmpty(row.uploaderNickname) }}</template>
        </el-table-column>
        <el-table-column label="异常状态" width="110">
          <template #default="{ row }">
            <StatusTag :value="row.isAbnormal ? 'abnormal' : 'normal'" kind="file" />
          </template>
        </el-table-column>
        <el-table-column label="上传时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="190">
          <template #default="{ row }">
            <el-button class="js-file-detail" link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button
              v-if="!row.isAbnormal && canMark"
              class="js-file-mark"
              link
              type="warning"
              @click="openMarkDialog(row)"
            >
              标记异常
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
        @current-change="loadFiles"
        @size-change="handleSearch"
      />
    </el-card>

    <el-drawer v-model="detailVisible" title="文件详情" size="560px">
      <div v-loading="detailLoading">
        <template v-if="selectedFile">
          <div class="file-preview-block">
            <el-image
              v-if="isImage(selectedFile)"
              class="file-preview-block__image"
              :src="resolveFileUrl(selectedFile.url)"
              fit="cover"
              :preview-src-list="[resolveFileUrl(selectedFile.url)]"
              preview-teleported
            >
              <template #error><span class="file-preview-block__empty">图片加载失败</span></template>
            </el-image>
            <span v-else class="file-preview-block__empty">非图片文件</span>
          </div>

          <dl class="detail-list">
            <dt>URL</dt>
            <dd>{{ formatEmpty(selectedFile.url) }}</dd>
            <dt>MIME 类型</dt>
            <dd>{{ formatEmpty(selectedFile.mimeType) }}</dd>
            <dt>大小</dt>
            <dd>{{ formatFileSize(selectedFile.size) }}</dd>
            <dt>上传人</dt>
            <dd>{{ formatEmpty(selectedFile.uploaderNickname) }}</dd>
            <dt>家庭</dt>
            <dd>{{ formatEmpty(selectedFile.family?.name) }}</dd>
            <dt>业务类型</dt>
            <dd>{{ formatEmpty(selectedFile.businessType) }}</dd>
            <dt>业务 ID</dt>
            <dd>{{ formatEmpty(selectedFile.businessId) }}</dd>
            <dt>异常状态</dt>
            <dd><StatusTag :value="selectedFile.isAbnormal ? 'abnormal' : 'normal'" kind="file" /></dd>
            <dt>异常原因</dt>
            <dd>{{ formatEmpty(selectedFile.abnormalReason) }}</dd>
            <dt>异常标记时间</dt>
            <dd>{{ formatDateTime(selectedFile.abnormalMarkedAt) }}</dd>
            <dt>上传时间</dt>
            <dd>{{ formatDateTime(selectedFile.createdAt) }}</dd>
          </dl>

          <div class="drawer-actions">
            <el-button
              v-if="!selectedFile.isAbnormal && canMark"
              class="js-file-mark"
              type="warning"
              @click="openMarkDialog(selectedFile)"
            >
              标记异常
            </el-button>
          </div>
        </template>
      </div>
    </el-drawer>

    <el-dialog v-model="markVisible" title="标记异常文件" width="420px">
      <el-form ref="markFormRef" :model="markForm" :rules="markRules" label-position="top">
        <el-form-item label="异常原因" prop="reason">
          <el-input
            v-model.trim="markForm.reason"
            type="textarea"
            :rows="4"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="markVisible = false">取消</el-button>
        <el-button type="warning" :loading="markLoading" @click="submitMarkAbnormal">确认标记</el-button>
      </template>
    </el-dialog>
  </section>
</template>
