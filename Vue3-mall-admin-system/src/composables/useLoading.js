import { ref } from 'vue'

/**
 * 加载状态组合式函数
 *
 * 使用示例：
 * const { loading, startLoading, stopLoading, withLoading } = useLoading()
 *
 * // 方式1：手动控制
 * startLoading()
 * await fetchData()
 * stopLoading()
 *
 * // 方式2：自动包装
 * await withLoading(async () => {
 *   await fetchData()
 * })
 */
export function useLoading(initialValue = false) {
  const loading = ref(initialValue)

  const startLoading = () => {
    loading.value = true
  }

  const stopLoading = () => {
    loading.value = false
  }

  // 包装异步函数，自动管理 loading 状态
  const withLoading = async (fn) => {
    try {
      startLoading()
      return await fn()
    } finally {
      stopLoading()
    }
  }

  return {
    loading,
    startLoading,
    stopLoading,
    withLoading
  }
}
