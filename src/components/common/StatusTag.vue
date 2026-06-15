<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  value?: string | null
  kind?: 'user' | 'recipe' | 'family' | 'ingredient' | 'ingredientCatalog' | 'shopping' | 'file'
}>()

const config = computed(() => {
  const map: Record<string, { label: string; type: 'success' | 'warning' | 'info' | 'danger' | 'primary' }> = {
    active: { label: '正常', type: 'success' },
    disabled: { label: '已禁用', type: 'danger' },
    enabled: { label: '已启用', type: 'success' },
    draft: { label: '草稿', type: 'info' },
    published: { label: '已发布', type: 'success' },
    hidden: { label: '已隐藏', type: 'warning' },
    offline: { label: '已下架', type: 'warning' },
    deleted: { label: '已删除', type: 'danger' },
    normal: { label: '正常', type: 'success' },
    expiring: { label: '临期', type: 'warning' },
    expired: { label: '已过期', type: 'danger' },
    abnormal: { label: '异常', type: 'danger' }
  }

  if (props.kind === 'ingredientCatalog' && props.value === 'disabled') {
    return { label: '已停用', type: 'info' as const }
  }

  return map[props.value || ''] || { label: props.value || '-', type: 'info' }
})
</script>

<template>
  <el-tag :type="config.type" effect="light">{{ config.label }}</el-tag>
</template>
