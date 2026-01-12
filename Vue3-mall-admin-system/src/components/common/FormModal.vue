<script setup>
/**
 * 通用表单弹窗组件
 *
 * 使用示例：
 * <FormModal
 *   v-model:show="showModal"
 *   :title="modalTitle"
 *   :loading="submitLoading"
 *   @submit="handleSubmit"
 *   @cancel="showModal = false"
 * >
 *   <n-form-item label="名称">
 *     <n-input v-model:value="formData.name" />
 *   </n-form-item>
 * </FormModal>
 */
import { NModal, NForm, NSpace, NButton, NSpin } from 'naive-ui'

// 使用 defineModel 简化双向绑定
const show = defineModel('show', { type: Boolean, default: false })

const props = defineProps({
  title: { type: String, default: '表单' },
  width: { type: String, default: '500px' },
  loading: { type: Boolean, default: false },

  // 表单配置
  labelPlacement: { type: String, default: 'left' },
  labelWidth: { type: String, default: '80px' },

  // 按钮文本
  cancelText: { type: String, default: '取消' },
  submitText: { type: String, default: '确定' }
})

const emit = defineEmits(['submit', 'cancel'])

const handleClose = () => {
  show.value = false
  emit('cancel')
}
</script>

<template>
  <n-modal
    v-model:show="show"
    preset="dialog"
    :title="title"
    :style="{ width }"
  >
    <n-spin :show="loading">
      <n-form :label-placement="labelPlacement" :label-width="labelWidth">
        <slot></slot>
      </n-form>
    </n-spin>

    <template #action>
      <n-space>
        <n-button @click="handleClose">{{ cancelText }}</n-button>
        <n-button type="primary" :loading="loading" @click="emit('submit')">
          {{ submitText }}
        </n-button>
      </n-space>
    </template>
  </n-modal>
</template>
