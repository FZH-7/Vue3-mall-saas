import { reactive } from 'vue'

/**
 * 分页逻辑组合式函数
 *
 * 使用示例：
 * const { pagination, setTotal, resetPage } = usePagination()
 */
export function usePagination(options = {}) {
  const {
    page = 1,
    pageSize = 10,
    pageSizes = [10, 20, 50],
    showSizePicker = true
  } = options

  const pagination = reactive({
    page,
    pageSize,
    pageSizes,
    showSizePicker,
    itemCount: 0,
    // 页码变化回调
    onUpdatePage: (p) => {
      pagination.page = p
    },
    // 每页条数变化回调
    onUpdatePageSize: (size) => {
      pagination.pageSize = size
      pagination.page = 1
    }
  })

  // 设置总条数
  const setTotal = (total) => {
    pagination.itemCount = total
  }

  // 重置到第一页
  const resetPage = () => {
    pagination.page = 1
  }

  return {
    pagination,
    setTotal,
    resetPage
  }
}
