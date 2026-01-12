<script setup>
/**
 * 通用搜索栏组件
 *
 * 使用示例：
 * <SearchBar
 *   v-model:keyword="searchForm.keyword"
 *   keyword-placeholder="请输入关键词"
 *   :filters="[
 *     { key: 'status', value: searchForm.status, options: statusOptions, placeholder: '状态', width: '120px' }
 *   ]"
 *   :show-add-button="true"
 *   add-button-text="添加商品"
 *   @search="handleSearch"
 *   @reset="handleReset"
 *   @add="handleAdd"
 * />
 */
import { NSpace, NInput, NSelect, NButton } from 'naive-ui'

// 使用 defineModel 简化双向绑定
const keyword = defineModel('keyword', { type: String, default: '' })

const props = defineProps({
  // 关键词搜索配置
  keywordPlaceholder: { type: String, default: '请输入关键词' },
  keywordWidth: { type: String, default: '200px' },
  showKeyword: { type: Boolean, default: true },

  // 筛选项数组
  filters: {
    type: Array,
    default: () => []
    // 每项格式: { key: string, value: any, options: array, placeholder: string, width: string }
  },

  // 添加按钮
  showAddButton: { type: Boolean, default: true },
  addButtonText: { type: String, default: '添加' }
})

const emit = defineEmits(['update:filters', 'search', 'reset', 'add'])

// 更新筛选项
const updateFilter = (key, value) => {
  emit('update:filters', { key, value })
}

// 重置
const handleReset = () => {
  keyword.value = ''
  emit('reset')
}
</script>

<template>
  <div class="search-bar">
    <n-space>
      <!-- 关键词输入 -->
      <n-input
        v-if="showKeyword"
        v-model:value="keyword"
        :placeholder="keywordPlaceholder"
        clearable
        :style="{ width: keywordWidth }"
      />

      <!-- 动态筛选项 -->
      <n-select
        v-for="filter in filters"
        :key="filter.key"
        :value="filter.value"
        :options="filter.options"
        :placeholder="filter.placeholder"
        :style="{ width: filter.width || '120px' }"
        @update:value="updateFilter(filter.key, $event)"
      />

      <!-- 搜索/重置按钮 -->
      <n-button type="primary" @click="$emit('search')">搜索</n-button>
      <n-button @click="handleReset">重置</n-button>
    </n-space>

    <!-- 添加按钮 -->
    <n-button v-if="showAddButton" type="primary" @click="$emit('add')">
      {{ addButtonText }}
    </n-button>
  </div>
</template>

<style scoped>
.search-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
