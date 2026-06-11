<script setup lang="ts">
defineProps<{
  title?: string
  description?: string
}>()
</script>

<template>
  <div class="empty-state">
    <strong>{{ title || '暂无数据' }}</strong>
    <span>{{ description || '调整筛选条件后再试。' }}</span>
  </div>
</template>
