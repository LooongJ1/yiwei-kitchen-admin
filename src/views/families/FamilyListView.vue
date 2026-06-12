<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'
import EmptyState from '../../components/common/EmptyState.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import StatusTag from '../../components/common/StatusTag.vue'
import { familyService } from '../../services/family.service'
import type { AdminFamilyDetail, AdminFamilyListItem, AdminFamilyQuery } from '../../types/family'
import { formatDateTime, formatEmpty } from '../../utils/format'

const loading = ref(false)
const detailLoading = ref(false)
const families = ref<AdminFamilyListItem[]>([])
const total = ref(0)
const selectedFamily = ref<AdminFamilyDetail | null>(null)
const detailVisible = ref(false)

const queryForm = reactive({
  keyword: '',
  status: '',
  createdRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

function buildQuery(): AdminFamilyQuery {
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: queryForm.keyword.trim() || undefined,
    status: queryForm.status || undefined,
    createdFrom: queryForm.createdRange[0],
    createdTo: queryForm.createdRange[1]
  }
}

async function loadFamilies() {
  loading.value = true
  try {
    const result = await familyService.getFamilies(buildQuery())
    families.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  void loadFamilies()
}

function handleReset() {
  queryForm.keyword = ''
  queryForm.status = ''
  queryForm.createdRange = []
  pagination.page = 1
  void loadFamilies()
}

async function openDetail(id: string) {
  detailVisible.value = true
  detailLoading.value = true
  try {
    selectedFamily.value = await familyService.getFamilyDetail(id)
  } catch {
    ElMessage.error('家庭不存在或已不可访问')
  } finally {
    detailLoading.value = false
  }
}

onMounted(loadFamilies)
</script>

<template>
  <section class="management-page">
    <PageHeader title="家庭管理" description="查看家庭基础信息、成员和业务数据摘要。" />

    <el-card class="filter-panel" shadow="never">
      <el-form :model="queryForm" label-position="top">
        <el-row :gutter="16">
          <el-col :xs="24" :md="8">
            <el-form-item label="关键词">
              <el-input v-model.trim="queryForm.keyword" placeholder="家庭名称 / Owner" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="5">
            <el-form-item label="状态">
              <el-select v-model="queryForm.status" placeholder="全部" clearable>
                <el-option label="正常" value="active" />
                <el-option label="已删除" value="deleted" />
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
      <el-table v-loading="loading" :data="families" row-key="id">
        <template #empty>
          <EmptyState title="暂无家庭" />
        </template>
        <el-table-column prop="name" label="家庭名称" min-width="160" />
        <el-table-column label="Owner" min-width="140">
          <template #default="{ row }">{{ formatEmpty(row.ownerNickname) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><StatusTag :value="row.status" kind="family" /></template>
        </el-table-column>
        <el-table-column prop="memberCount" label="成员数" width="90" />
        <el-table-column prop="recipeCount" label="菜谱数" width="90" />
        <el-table-column prop="ingredientCount" label="食材数" width="90" />
        <el-table-column prop="shoppingListCount" label="购物清单数" width="120" />
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="110">
          <template #default="{ row }">
            <el-button class="js-family-detail" link type="primary" @click="openDetail(row.id)">详情</el-button>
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
        @current-change="loadFamilies"
        @size-change="handleSearch"
      />
    </el-card>

    <el-drawer v-model="detailVisible" title="家庭详情" size="560px">
      <div v-loading="detailLoading">
        <template v-if="selectedFamily">
          <dl class="detail-list">
            <dt>家庭名称</dt>
            <dd>{{ formatEmpty(selectedFamily.name) }}</dd>
            <dt>Owner</dt>
            <dd>{{ formatEmpty(selectedFamily.ownerNickname) }}</dd>
            <dt>状态</dt>
            <dd><StatusTag :value="selectedFamily.status" kind="family" /></dd>
            <dt>创建时间</dt>
            <dd>{{ formatDateTime(selectedFamily.createdAt) }}</dd>
            <dt>成员数</dt>
            <dd>{{ selectedFamily.memberCount }}</dd>
            <dt>菜谱数</dt>
            <dd>{{ selectedFamily.recipeCount }}</dd>
            <dt>食材数</dt>
            <dd>{{ selectedFamily.ingredientCount }}</dd>
            <dt>购物清单数</dt>
            <dd>{{ selectedFamily.shoppingListCount }}</dd>
          </dl>

          <h3 class="detail-section-title">成员摘要</h3>
          <el-empty v-if="!selectedFamily.members?.length" description="暂无成员" />
          <div v-else class="detail-stack">
            <div v-for="member in selectedFamily.members" :key="member.id" class="detail-row">
              <span>{{ formatEmpty(member.nickname) }}</span>
              <span>{{ formatEmpty(member.role) }}</span>
            </div>
          </div>

          <h3 class="detail-section-title">菜谱摘要</h3>
          <el-empty v-if="!selectedFamily.recipes?.length" description="暂无菜谱" />
          <div v-else class="detail-stack">
            <div v-for="recipe in selectedFamily.recipes" :key="recipe.id" class="detail-row">
              <span>{{ recipe.title }}</span>
              <StatusTag :value="recipe.status" kind="recipe" />
            </div>
          </div>

          <h3 class="detail-section-title">食材摘要</h3>
          <el-empty v-if="!selectedFamily.ingredients?.length" description="暂无食材" />
          <div v-else class="detail-stack">
            <div v-for="ingredient in selectedFamily.ingredients" :key="ingredient.id" class="detail-row">
              <span>{{ ingredient.name }}</span>
              <span>{{ formatEmpty(ingredient.quantity) }} {{ formatEmpty(ingredient.unit) }}</span>
            </div>
          </div>

          <h3 class="detail-section-title">购物清单摘要</h3>
          <el-empty v-if="!selectedFamily.shoppingLists?.length" description="暂无购物清单" />
          <div v-else class="detail-stack">
            <div v-for="list in selectedFamily.shoppingLists" :key="list.id" class="detail-row">
              <span>{{ list.name }}</span>
              <span>{{ formatEmpty(list.itemCount) }} 项</span>
            </div>
          </div>
        </template>
      </div>
    </el-drawer>
  </section>
</template>
