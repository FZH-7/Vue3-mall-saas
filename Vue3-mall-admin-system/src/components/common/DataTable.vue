<script setup>
/**
 * 通用数据表格组件（带加载状态和分页）
 *
 * 使用示例：
 * <DataTable
 *   :columns="columns"
 *   :data="tableData"
 *   :loading="loading"
 *   :pagination="pagination"
 * />
 */
import { NDataTable, NSpin } from 'naive-ui'

defineProps({
  columns: { type: Array, required: true },
  data: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  pagination: { type: [Object, Boolean], default: false },
  bordered: { type: Boolean, default: false },
  striped: { type: Boolean, default: true },
  rowKey: { type: Function, default: (row) => row.id }
})
</script>

<template>
  <n-spin :show="loading">
    <n-data-table
      :columns="columns"
      :data="data"
      :pagination="pagination"
      :bordered="bordered"
      :striped="striped"
      :row-key="rowKey"
      @update:page="(page) => pagination.page = page"
      @update:page-size="(pageSize) => pagination.pageSize = pageSize"
    />
  </n-spin>
</template>
