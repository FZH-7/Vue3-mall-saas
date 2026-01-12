<script setup>
/**
 * 通用操作按钮组件
 *
 * 使用示例：
 * <ActionButtons
 *   :row="row"
 *   :show-status="true"
 *   :show-delete="row.role !== 1"
 *   delete-confirm-text="确定删除吗？"
 *   @edit="handleEdit"
 *   @delete="handleDelete"
 *   @toggle-status="handleToggleStatus"
 * />
 */
import { NSpace, NButton, NPopconfirm } from 'naive-ui'

defineProps({
  row: { type: Object, required: true },

  // 编辑按钮
  showEdit: { type: Boolean, default: true },
  editText: { type: String, default: '编辑' },

  // 状态切换按钮
  showStatus: { type: Boolean, default: false },
  statusActiveText: { type: String, default: '禁用' },
  statusInactiveText: { type: String, default: '启用' },

  // 删除按钮
  showDelete: { type: Boolean, default: true },
  deleteText: { type: String, default: '删除' },
  deleteConfirmText: { type: String, default: '确定删除吗？' }
})

const emit = defineEmits(['edit', 'delete', 'toggle-status'])
</script>

<template>
  <n-space>
    <!-- 编辑按钮 -->
    <n-button
      v-if="showEdit"
      size="small"
      type="primary"
      @click="emit('edit', row)"
    >
      {{ editText }}
    </n-button>

    <!-- 状态切换按钮 -->
    <n-button
      v-if="showStatus"
      size="small"
      :type="row.status ? 'warning' : 'success'"
      @click="emit('toggle-status', row)"
    >
      {{ row.status ? statusActiveText : statusInactiveText }}
    </n-button>

    <!-- 删除按钮 -->
    <n-popconfirm v-if="showDelete" @positive-click="emit('delete', row)">
      <template #trigger>
        <n-button size="small" type="error">{{ deleteText }}</n-button>
      </template>
      {{ deleteConfirmText }}
    </n-popconfirm>
  </n-space>
</template>
