<script setup>
import { h, ref, computed, watch, onMounted } from 'vue'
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
  NTag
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
  RefreshOutline,
  CloseOutline,
  ChevronDownOutline
} from '@vicons/ionicons5'

const router = useRouter()
const route = useRoute()
const collapsed = ref(false)

// 当前登录用户信息
const currentUser = ref({
  username: 'admin',
  nickname: '管理员',
  avatar: 'https://07akioni.oss-cn-beijing.aliyuncs.com/07akioni.jpeg'
})

onMounted(() => {
  const userStr = localStorage.getItem('adminUser')
  if (userStr) {
    const user = JSON.parse(userStr)
    currentUser.value = {
      username: user.username,
      nickname: user.nickname || user.username,
      avatar: user.avatar || 'https://07akioni.oss-cn-beijing.aliyuncs.com/07akioni.jpeg'
    }
  }
})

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
    localStorage.removeItem('adminUser')
    router.push('/login')
  } else if (key === 'profile') {
    router.push('/profile')
  }
}

const toggleCollapse = () => {
  collapsed.value = !collapsed.value
}

// 标签导航栏
const tabList = ref([
  { path: '/dashboard', title: '主控台', closable: false }
])

// 路由标题映射
const routeTitleMap = {
  '/dashboard': '主控台',
  '/goods/list': '商品管理',
  '/goods/category': '分类管理',
  '/goods/spec': '规格管理',
  '/goods/coupon': '优惠券管理',
  '/users/list': '用户管理',
  '/users/level': '会员等级',
  '/orders/list': '订单管理',
  '/orders/comment': '评论管理',
  '/admin/list': '管理员管理',
  '/admin/role': '角色管理',
  '/admin/permission': '权限管理',
  '/settings/base': '基础设置',
  '/settings/trade': '交易设置',
  '/settings/shipping': '物流设置',
  '/distribution/list': '分销员管理',
  '/distribution/settings': '分销设置',
  '/other/gallery': '图库管理',
  '/other/notice': '公告管理',
  '/profile': '个人中心'
}

// 监听路由变化，添加标签
watch(() => route.path, (newPath) => {
  const exists = tabList.value.some(tab => tab.path === newPath)
  if (!exists && routeTitleMap[newPath]) {
    tabList.value.push({
      path: newPath,
      title: routeTitleMap[newPath],
      closable: true
    })
  }
}, { immediate: true })

// 点击标签
const handleTabClick = (path) => {
  router.push(path)
}

// 关闭标签
const handleTabClose = (path, e) => {
  e.stopPropagation()
  const index = tabList.value.findIndex(tab => tab.path === path)
  if (index > -1) {
    tabList.value.splice(index, 1)
    // 如果关闭的是当前标签，跳转到前一个标签
    if (route.path === path) {
      const newIndex = Math.min(index, tabList.value.length - 1)
      router.push(tabList.value[newIndex].path)
    }
  }
}

// 标签操作下拉菜单
const tabMenuOptions = [
  { label: '关闭其他', key: 'closeOther' },
  { label: '全部关闭', key: 'closeAll' }
]

const handleTabMenuSelect = (key) => {
  if (key === 'closeOther') {
    // 保留主控台和当前标签
    tabList.value = tabList.value.filter(tab => !tab.closable || tab.path === route.path)
  } else if (key === 'closeAll') {
    // 只保留主控台
    tabList.value = tabList.value.filter(tab => !tab.closable)
    router.push('/dashboard')
  }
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
      <n-layout-header bordered style="height: 60px; padding: 0 24px; background: #fff">
        <div class="header-content">
          <div class="header-left">
            <n-icon size="20" color="#333" style="cursor: pointer" @click="toggleCollapse">
              <MenuOutline />
            </n-icon>
            <n-icon size="20" color="#333" style="cursor: pointer; margin-left: 16px">
              <RefreshOutline />
            </n-icon>
          </div>
          <div class="header-right">
            <n-dropdown :options="userOptions" @select="handleUserSelect">
              <n-space align="center" style="cursor: pointer">
                <n-avatar round size="small" :src="currentUser.avatar" />
                <span style="color: #333">{{ currentUser.nickname }}</span>
              </n-space>
            </n-dropdown>
          </div>
        </div>
      </n-layout-header>

      <!-- 标签导航栏 -->
      <div class="tabs-nav">
        <div class="tabs-list">
          <div
            v-for="tab in tabList"
            :key="tab.path"
            :class="['tab-item', { active: route.path === tab.path }]"
            @click="handleTabClick(tab.path)"
          >
            <span class="tab-title">{{ tab.title }}</span>
            <n-icon
              v-if="tab.closable"
              size="14"
              class="tab-close"
              @click="handleTabClose(tab.path, $event)"
            >
              <CloseOutline />
            </n-icon>
          </div>
        </div>
        <n-dropdown :options="tabMenuOptions" @select="handleTabMenuSelect">
          <div class="tabs-menu">
            <n-icon size="16"><ChevronDownOutline /></n-icon>
          </div>
        </n-dropdown>
      </div>

      <!-- 内容区域 -->
      <n-layout-content content-style="padding: 24px; background: #f5f7f9; overflow: auto;">
        <router-view />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<style scoped>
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

.tabs-nav {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 6px 12px;
  border-bottom: 1px solid #e8e8e8;
}

.tabs-list {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  overflow-x: auto;
}

.tabs-nav::-webkit-scrollbar {
  height: 4px;
}

.tabs-nav::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 2px;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
  font-size: 13px;
  color: #666;
  transition: all 0.2s;
}

.tab-item:hover {
  color: #1890ff;
  background: #e6f7ff;
  border-color: #91d5ff;
}

.tab-item.active {
  color: #1890ff;
  background: #e6f7ff;
  border-color: #1890ff;
}

.tab-close {
  border-radius: 50%;
  padding: 2px;
  transition: all 0.2s;
}

.tab-close:hover {
  background: rgba(0, 0, 0, 0.1);
}

.tabs-menu {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 28px;
  margin-left: 8px;
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
}

.tabs-menu:hover {
  color: #1890ff;
  border-color: #1890ff;
}
</style>
