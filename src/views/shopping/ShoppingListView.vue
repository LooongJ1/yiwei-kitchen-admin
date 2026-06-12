<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'
import EmptyState from '../../components/common/EmptyState.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import StatusTag from '../../components/common/StatusTag.vue'
import { shoppingService } from '../../services/shopping.service'
import type {
  AdminShoppingListDetail,
  AdminShoppingListItem,
  AdminShoppingListQuery
} from '../../types/shopping'
import { formatDateTime, formatEmpty } from '../../utils/format'

const loading = ref(false)
const detailLoading = ref(false)
const shoppingLists = ref<AdminShoppingListItem[]>([])
const total = ref(0)
const selectedList = ref<AdminShoppingListDetail | null>(null)
const detailVisible = ref(false)

const queryForm = reactive({
  keyword: '',
  status: '',
  familyId: '',
  userId: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

function buildQuery(): AdminShoppingListQuery {
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: queryForm.keyword.trim() || undefined,
    status: queryForm.status.trim() || undefined,
    familyId: queryForm.familyId.trim() || undefined,
    userId: queryForm.userId.trim() || undefined
  }
}

async function loadShoppingLists() {
  loading.value = true
  try {
    const result = await shoppingService.getShoppingLists(buildQuery())
    shoppingLists.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  void loadShoppingLists()
}

function handleReset() {
  queryForm.keyword = ''
  queryForm.status = ''
  queryForm.familyId = ''
  queryForm.userId = ''
  pagination.page = 1
  void loadShoppingLists()
}

async function openDetail(id: string) {
  detailVisible.value = true
  detailLoading.value = true
  try {
    selectedList.value = await shoppingService.getShoppingListDetail(id)
  } catch {
    ElMessage.error('购物清单不存在或已不可访问')
  } finally {
    detailLoading.value = false
  }
}

onMounted(loadShoppingLists)
</script>

<template>
  <section class="management-page">
    <PageHeader title="购物清单" description="查看家庭购物清单和清单项完成情况。" />

    <el-card class="filter-panel" shadow="never">
      <el-form :model="queryForm" label-position="top">
        <el-row :gutter="16">
          <el-col :xs="24" :md="7">
            <el-form-item label="关键词">
              <el-input v-model.trim="queryForm.keyword" placeholder="清单名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
            <el-form-item label="状态">
              <el-input v-model.trim="queryForm.status" placeholder="状态" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
            <el-form-item label="家庭 ID">
              <el-input v-model.trim="queryForm.familyId" placeholder="familyId" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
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
      <el-table v-loading="loading" :data="shoppingLists" row-key="id">
        <template #empty>
          <EmptyState title="暂无购物清单" />
        </template>
        <el-table-column prop="name" label="清单名称" min-width="160" />
        <el-table-column label="家庭" min-width="140">
          <template #default="{ row }">{{ formatEmpty(row.familyName) }}</template>
        </el-table-column>
        <el-table-column label="Owner" min-width="120">
          <template #default="{ row }">{{ formatEmpty(row.ownerNickname) }}</template>
        </el-table-column>
        <el-table-column prop="itemCount" label="商品数量" width="100" />
        <el-table-column prop="completedItemCount" label="已完成数量" width="110" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }"><StatusTag :value="row.status" kind="shopping" /></template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="110">
          <template #default="{ row }">
            <el-button class="js-shopping-detail" link type="primary" @click="openDetail(row.id)">详情</el-button>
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
        @current-change="loadShoppingLists"
        @size-change="handleSearch"
      />
    </el-card>

    <el-drawer v-model="detailVisible" title="购物清单详情" size="620px">
      <div v-loading="detailLoading">
        <template v-if="selectedList">
          <dl class="detail-list">
            <dt>清单名称</dt>
            <dd>{{ formatEmpty(selectedList.name) }}</dd>
            <dt>家庭</dt>
            <dd>{{ formatEmpty(selectedList.familyName) }}</dd>
            <dt>Owner</dt>
            <dd>{{ formatEmpty(selectedList.ownerNickname) }}</dd>
            <dt>商品数量</dt>
            <dd>{{ selectedList.itemCount }}</dd>
            <dt>已完成数量</dt>
            <dd>{{ selectedList.completedItemCount }}</dd>
            <dt>状态</dt>
            <dd><StatusTag :value="selectedList.status" kind="shopping" /></dd>
            <dt>创建时间</dt>
            <dd>{{ formatDateTime(selectedList.createdAt) }}</dd>
            <dt>更新时间</dt>
            <dd>{{ formatDateTime(selectedList.updatedAt) }}</dd>
          </dl>

          <h3 class="detail-section-title">购物项</h3>
          <el-empty v-if="!selectedList.items?.length" description="暂无购物项" />
          <div v-else class="detail-stack">
            <div v-for="item in selectedList.items" :key="item.id" class="detail-row">
              <span>{{ item.name }}</span>
              <span>
                {{ formatEmpty(item.quantity) }} {{ formatEmpty(item.unit) }}
                / {{ item.completed ? '已完成' : '未完成' }}
                <template v-if="item.relatedRecipe"> / {{ item.relatedRecipe.title }}</template>
              </span>
            </div>
          </div>
        </template>
      </div>
    </el-drawer>
  </section>
</template>
