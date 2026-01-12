import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

/**
 * 用户状态管理 Store
 *
 * 使用 Pinia + 持久化插件管理登录用户信息
 * 替代原来的 localStorage 直接操作
 */
export const useUserStore = defineStore('user', () => {
  // 当前登录用户信息
  const user = ref(null)

  // 计算属性：是否已登录
  const isLoggedIn = computed(() => !!user.value)

  // 设置用户信息（登录时调用）
  function setUser(data) {
    user.value = data
  }

  // 更新用户部分信息
  function updateUser(data) {
    if (user.value) {
      user.value = { ...user.value, ...data }
    }
  }

  // 退出登录
  function logout() {
    user.value = null
  }

  return { user, isLoggedIn, setUser, updateUser, logout }
}, {
  persist: true  // 自动持久化到 localStorage
})
