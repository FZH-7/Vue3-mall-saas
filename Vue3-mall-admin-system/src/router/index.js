/**
 * Vue Router 路由配置文件
 *
 * 路由是 Vue 单页应用（SPA）的核心，负责：
 * - URL 与组件的映射关系
 * - 页面导航和跳转
 * - 路由守卫（权限控制）
 *
 * 官方文档：https://router.vuejs.org/zh/
 */

// 从 vue-router 导入创建路由和历史模式的函数
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

/**
 * 创建路由实例
 *
 * createWebHistory: 使用 HTML5 History 模式，URL 更美观（无 # 号）
 * 例如：http://localhost:5173/dashboard 而不是 http://localhost:5173/#/dashboard
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  /**
   * 路由配置数组
   * 每个路由对象包含：
   * - path: URL 路径
   * - name: 路由名称（可选，用于编程式导航）
   * - component: 对应的 Vue 组件
   * - meta: 路由元信息（可自定义，如权限标识）
   * - children: 子路由（嵌套路由）
   */
  routes: [
    // 根路径重定向到登录页
    {
      path: '/',
      redirect: '/login'  // redirect: 重定向，访问 / 时自动跳转到 /login
    },

    // 登录页（不需要认证）
    {
      path: '/login',
      name: 'Login',
      // 懒加载：使用 () => import() 语法，只有访问该路由时才加载组件
      // 这样可以减少首次加载时间，提升性能
      component: () => import('@/views/Login.vue'),
      meta: { requiresAuth: false }  // meta 元信息：标记此页面不需要登录
    },

    // 后台管理主布局（需要认证）
    // 这是一个嵌套路由，所有子页面都会显示在 AdminLayout 的 <router-view> 中
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true },  // 标记此路由及其子路由需要登录
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/Dashboard.vue')
        },
        {
          path: 'goods/list',
          name: 'GoodsList',
          component: () => import('@/views/goods/GoodsList.vue')
        },
        {
          path: 'goods/category',
          name: 'GoodsCategory',
          component: () => import('@/views/goods/CategoryList.vue')
        },
        {
          path: 'goods/spec',
          name: 'GoodsSpec',
          component: () => import('@/views/goods/SpecList.vue')
        },
        {
          path: 'goods/coupon',
          name: 'GoodsCoupon',
          component: () => import('@/views/goods/CouponList.vue')
        },
        {
          path: 'users/list',
          name: 'UsersList',
          component: () => import('@/views/users/UserList.vue')
        },
        {
          path: 'users/level',
          name: 'UsersLevel',
          component: () => import('@/views/users/LevelList.vue')
        },
        {
          path: 'orders/list',
          name: 'OrdersList',
          component: () => import('@/views/orders/OrderList.vue')
        },
        {
          path: 'orders/comment',
          name: 'OrdersComment',
          component: () => import('@/views/orders/CommentList.vue')
        },
        {
          path: 'admin/list',
          name: 'AdminList',
          component: () => import('@/views/admin/AdminList.vue')
        },
        {
          path: 'admin/role',
          name: 'AdminRole',
          component: () => import('@/views/admin/RoleList.vue')
        },
        {
          path: 'admin/permission',
          name: 'AdminPermission',
          component: () => import('@/views/admin/PermissionList.vue')
        },
        {
          path: 'settings/base',
          name: 'SettingsBase',
          component: () => import('@/views/settings/BaseSetting.vue')
        },
        {
          path: 'settings/trade',
          name: 'SettingsTrade',
          component: () => import('@/views/settings/TradeSetting.vue')
        },
        {
          path: 'settings/shipping',
          name: 'SettingsShipping',
          component: () => import('@/views/settings/ShippingSetting.vue')
        },
        {
          path: 'distribution/list',
          name: 'DistributionList',
          component: () => import('@/views/distribution/DistributorList.vue')
        },
        {
          path: 'distribution/settings',
          name: 'DistributionSettings',
          component: () => import('@/views/distribution/DistributionSetting.vue')
        },
        {
          path: 'other/gallery',
          name: 'OtherGallery',
          component: () => import('@/views/other/GalleryList.vue')
        },
        {
          path: 'other/notice',
          name: 'OtherNotice',
          component: () => import('@/views/other/NoticeList.vue')
        },
        {
          path: 'profile',
          name: 'Profile',
          component: () => import('@/views/Profile.vue')
        }
      ]
    }
  ]
})

/**
 * 路由守卫（Navigation Guards）
 *
 * 路由守卫是 Vue Router 提供的钩子函数，可以在路由跳转前/后执行逻辑
 * 常用于：
 * - 登录验证：未登录用户不能访问后台页面
 * - 权限控制：普通用户不能访问管理员页面
 * - 页面访问记录
 *
 * beforeEach: 全局前置守卫，每次路由跳转前都会执行
 * 参数说明：
 * - to: 即将要进入的目标路由对象
 * - from: 当前正要离开的路由对象
 * - next: 函数，必须调用来确定跳转行为
 *   - next(): 放行，正常跳转
 *   - next('/login'): 跳转到指定路由
 *   - next(false): 取消跳转
 */
router.beforeEach((to, from, next) => {
  // 从 Pinia Store 获取登录状态
  const userStore = useUserStore()

  // to.matched: 当前路由匹配的所有路由记录（包括父路由）
  // some(): 数组方法，只要有一个元素满足条件就返回 true
  // 这里检查目标路由及其父路由是否有 requiresAuth: true
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // 需要认证但未登录
    if (!userStore.isLoggedIn) {
      // 跳转到登录页，并携带 redirect 参数记录原本想访问的页面
      // 登录成功后可以跳转回来
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else {
      // 已登录，放行
      next()
    }
  } else {
    // 不需要认证的页面（如登录页）
    // 如果已登录用户访问登录页，直接跳转到首页
    if (to.path === '/login' && userStore.isLoggedIn) {
      next({ path: '/dashboard' })
    } else {
      next()
    }
  }
})

// 导出路由实例，在 main.js 中使用
export default router
