<script setup>
import { h, ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  NLayout,
  NLayoutSider,
  NLayoutHeader,
  NLayoutContent,
  NMenu,
  NIcon,
  NAvatar,
  NDropdown,
  NSpace,
  NBreadcrumb,
  NBreadcrumbItem
} from 'naive-ui'
import {
  HomeOutline,
  CartOutline,
  PeopleOutline,
  ReceiptOutline,
  SettingsOutline,
  GridOutline,
  LogOutOutline,
  PersonOutline,
  MenuOutline,
  RefreshOutline
} from '@vicons/ionicons5'

const router = useRouter()
const route = useRoute()
const collapsed = ref(false)

const renderIcon = (icon) => {
  return () => h(NIcon, null, { default: () => h(icon) })
}

const menuOptions = [
  {
    label: '后台面板',
    key: 'dashboard',
    icon: renderIcon(HomeOutline),
    children: [
      {
        label: '主控台',
        key: '/dashboard'
      }
    ]
  },
  {
    label: '商品管理',
    key: 'goods',
    icon: renderIcon(GridOutline),
    children: [
      { label: '商品管理', key: '/goods/list' },
      { label: '分类管理', key: '/goods/category' },
      { label: '规格管理', key: '/goods/spec' },
      { label: '优惠券管理', key: '/goods/coupon' }
    ]
  },
  {
    label: '用户管理',
    key: 'users',
    icon: renderIcon(PeopleOutline),
    children: [
      { label: '用户管理', key: '/users/list' },
      { label: '会员等级', key: '/users/level' }
    ]
  },
  {
    label: '订单管理',
    key: 'orders',
    icon: renderIcon(ReceiptOutline),
    children: [
      { label: '订单管理', key: '/orders/list' },
      { label: '评论管理', key: '/orders/comment' }
    ]
  },
  {
    label: '管理员管理',
    key: 'admin',
    icon: renderIcon(PersonOutline),
    children: [
      { label: '管理员管理', key: '/admin/list' },
      { label: '角色管理', key: '/admin/role' },
      { label: '权限管理', key: '/admin/permission' }
    ]
  },
  {
    label: '系统设置',
    key: 'settings',
    icon: renderIcon(SettingsOutline),
    children: [
      { label: '基础设置', key: '/settings/base' },
      { label: '交易设置', key: '/settings/trade' },
      { label: '物流设置', key: '/settings/shipping' }
    ]
  },
  {
    label: '分销模块',
    key: 'distribution',
    icon: renderIcon(CartOutline),
    children: [
      { label: '分销员管理', key: '/distribution/list' },
      { label: '分销设置', key: '/distribution/settings' }
    ]
  },
  {
    label: '其他模块',
    key: 'other',
    icon: renderIcon(GridOutline),
    children: [
      { label: '图库管理', key: '/other/gallery' },
      { label: '公告管理', key: '/other/notice' }
    ]
  }
]

const userOptions = [
  {
    label: '个人中心',
    key: 'profile'
  },
  {
    label: '退出登录',
    key: 'logout',
    icon: renderIcon(LogOutOutline)
  }
]

const activeKey = computed(() => route.path)

const handleMenuUpdate = (key) => {
  router.push(key)
}

const handleUserSelect = (key) => {
  if (key === 'logout') {
    router.push('/login')
  }
}

const toggleCollapse = () => {
  collapsed.value = !collapsed.value
}
</script>

<template>
  <n-layout has-sider style="height: 100%">
    <!-- 侧边栏 -->
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="220"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
      :native-scrollbar="false"
      style="background: #001529"
    >
      <!-- Logo -->
      <div class="logo">
        <img src="@/assets/logo.svg" alt="logo" class="logo-img" />
        <span v-if="!collapsed" class="logo-text">帝莎编程</span>
      </div>
      <!-- 菜单 -->
      <n-menu
        :collapsed="collapsed"
        :collapsed-width="64"
        :collapsed-icon-size="22"
        :options="menuOptions"
        :value="activeKey"
        @update:value="handleMenuUpdate"
        :inverted="true"
        accordion
      />
    </n-layout-sider>

    <n-layout>
      <!-- 顶部导航 -->
      <n-layout-header bordered style="height: 60px; padding: 0 24px; background: #1890ff">
        <div class="header-content">
          <div class="header-left">
            <n-icon size="20" color="#fff" style="cursor: pointer" @click="toggleCollapse">
              <MenuOutline />
            </n-icon>
            <n-icon size="20" color="#fff" style="cursor: pointer; margin-left: 16px">
              <RefreshOutline />
            </n-icon>
          </div>
          <div class="header-right">
            <n-dropdown :options="userOptions" @select="handleUserSelect">
              <n-space align="center" style="cursor: pointer">
                <n-avatar round size="small" src="https://07akioni.oss-cn-beijing.aliyuncs.com/07akioni.jpeg" />
                <span style="color: #fff">admin</span>
              </n-space>
            </n-dropdown>
          </div>
        </div>
      </n-layout-header>

      <!-- 内容区域 -->
      <n-layout-content content-style="padding: 24px; background: #f5f7f9; overflow: auto;">
        <router-view />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<style scoped>
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  background: #002140;
}

.logo-img {
  width: 32px;
  height: 32px;
}

.logo-text {
  margin-left: 12px;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  white-space: nowrap;
}

.header-content {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
}
</style>
