<script setup>
/**
 * 通用状态标签组件
 *
 * 使用示例：
 * <StatusTag :status="row.status" />
 * <StatusTag :status="row.status" active-text="上架中" inactive-text="已下架" />
 * <StatusTag :status="row.status" :type-map="{ true: 'success', false: 'error' }" />
 */
import { computed } from 'vue'
import { NTag } from 'naive-ui'

const props = defineProps({
  // 状态值（布尔值或 0/1）
  status: { type: [Boolean, Number], required: true },

  // 显示文本
  activeText: { type: String, default: '正常' },
  inactiveText: { type: String, default: '禁用' },

  // 标签类型映射
  activeType: { type: String, default: 'success' },
  inactiveType: { type: String, default: 'default' }
})

const isActive = computed(() => {
  return props.status === true || props.status === 1
})

const tagType = computed(() => {
  return isActive.value ? props.activeType : props.inactiveType
})

const tagText = computed(() => {
  return isActive.value ? props.activeText : props.inactiveText
})
</script>

<template>
  <n-tag :type="tagType">{{ tagText }}</n-tag>
</template>
