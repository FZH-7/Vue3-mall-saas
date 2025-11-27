import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue')
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/Register.vue')
    },
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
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
        }
      ]
    }
  ]
})

export default router
