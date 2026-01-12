import { ref, reactive } from 'vue'

/**
 * 弹窗逻辑组合式函数
 *
 * 使用示例：
 * const { showModal, modalTitle, formData, openAdd, openEdit, closeModal } = useModal({
 *   defaultForm: { name: '', status: 1 }
 * })
 */
export function useModal(options = {}) {
  const {
    defaultForm = {},
    addTitle = '添加',
    editTitle = '编辑'
  } = options

  const showModal = ref(false)
  const modalTitle = ref(addTitle)
  const isEdit = ref(false)
  const formData = reactive({ ...defaultForm })

  // 打开新增弹窗
  const openAdd = () => {
    modalTitle.value = addTitle
    isEdit.value = false
    Object.assign(formData, { ...defaultForm, id: null })
    showModal.value = true
  }

  // 打开编辑弹窗
  const openEdit = (row) => {
    modalTitle.value = editTitle
    isEdit.value = true
    Object.assign(formData, { ...row })
    showModal.value = true
  }

  // 关闭弹窗
  const closeModal = () => {
    showModal.value = false
  }

  // 重置表单
  const resetForm = () => {
    Object.assign(formData, { ...defaultForm, id: null })
  }

  return {
    showModal,
    modalTitle,
    isEdit,
    formData,
    openAdd,
    openEdit,
    closeModal,
    resetForm
  }
}
