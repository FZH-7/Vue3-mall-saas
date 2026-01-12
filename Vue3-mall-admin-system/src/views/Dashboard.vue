<script setup>
defineOptions({
  name: 'DashboardView'
})

import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  NCard,
  NGrid,
  NGridItem,
  NStatistic,
  NIcon,
  NButton,
  NButtonGroup,
  NTag,
} from 'naive-ui'
import {
  PersonOutline,
  CartOutline,
  ReceiptOutline,
  ChatbubbleOutline,
  MegaphoneOutline,
  ImagesOutline,
  SettingsOutline,
  GiftOutline
} from '@vicons/ionicons5'
import { supabase } from '@/lib/supabase'

const router = useRouter()
const activeTab = ref('week')
const loading = ref(true)

// 统计数据
const statsData = reactive([
  { title: '支付订单', value: 0, subTitle: '总支付订单', subValue: 0, color: '#1890ff' },
  { title: '订单量', value: 0, subTitle: '转化率', subValue: '0%', color: '#1890ff' },
  { title: '销售额', value: 0, subTitle: '总销售额', subValue: '0', color: '#1890ff' },
  { title: '新增用户', value: 0, subTitle: '总用户', subValue: '0人', color: '#1890ff' }
])

const quickLinks = [
  { name: '用户', icon: PersonOutline, color: '#1890ff', path: '/users/list' },
  { name: '商品', icon: CartOutline, color: '#52c41a', path: '/goods/list' },
  { name: '订单', icon: ReceiptOutline, color: '#faad14', path: '/orders/list' },
  { name: '评价', icon: ChatbubbleOutline, color: '#13c2c2', path: '/orders/comment' },
  { name: '图库', icon: ImagesOutline, color: '#722ed1', path: '/other/gallery' },
  { name: '公告', icon: MegaphoneOutline, color: '#eb2f96', path: '/other/notice' },
  { name: '配置', icon: SettingsOutline, color: '#fa541c', path: '/settings/base' },
  { name: '优惠券', icon: GiftOutline, color: '#fadb14', path: '/goods/coupon' }
]

// 快捷入口点击
const handleQuickLink = (path) => {
  router.push(path)
}

const shopStats = reactive([
  { label: '审核中', value: 0, path: '/goods/list' },
  { label: '销售中', value: 0, path: '/goods/list' },
  { label: '已下架', value: 0, path: '/goods/list' },
  { label: '库存预警', value: 0, path: '/goods/list' }
])

// 店铺提示点击
const handleShopStat = (path) => {
  router.push(path)
}

// 订单统计数据
const orderChartData = reactive({
  month: Array(30).fill(0),
  week: Array(7).fill(0),
  day: Array(24).fill(0)
})

const chartData = computed(() => {
  return orderChartData[activeTab.value] || orderChartData.week
})

const maxValue = computed(() => Math.max(...chartData.value, 1))

// 获取今日开始时间
const getTodayStart = () => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today.toISOString()
}

// 获取统计数据
const fetchDashboardData = async () => {
  loading.value = true
  try {
    const todayStart = getTodayStart()

    // 获取订单数据
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')

    if (!ordersError && orders) {
      const todayOrders = orders.filter(o => new Date(o.created_at) >= new Date(todayStart))
      const paidOrders = orders.filter(o => o.status >= 1) // 已支付订单
      const todayPaidOrders = todayOrders.filter(o => o.status >= 1)

      // 支付订单
      statsData[0].value = todayPaidOrders.length
      statsData[0].subValue = paidOrders.length

      // 订单量和转化率
      statsData[1].value = todayOrders.length
      const rate = orders.length > 0 ? Math.round((paidOrders.length / orders.length) * 100) : 0
      statsData[1].subValue = rate + '%'

      // 销售额
      const todaySales = todayPaidOrders.reduce((sum, o) => sum + (o.total_amount || o.payAmount || 0), 0)
      const totalSales = paidOrders.reduce((sum, o) => sum + (o.total_amount || o.payAmount || 0), 0)
      statsData[2].value = todaySales.toFixed(2)
      statsData[2].subValue = totalSales.toFixed(2)

      // 生成图表数据
      generateChartData(orders)
    }

    // 获取用户数据
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')

    if (!usersError && users) {
      const todayUsers = users.filter(u => new Date(u.created_at) >= new Date(todayStart))
      statsData[3].value = todayUsers.length
      statsData[3].subValue = users.length + '人'
    }

    // 获取商品数据
    const { data: goods, error: goodsError } = await supabase
      .from('goods')
      .select('*')

    if (!goodsError && goods) {
      shopStats[0].value = goods.filter(g => g.status === 2).length // 审核中
      shopStats[1].value = goods.filter(g => g.status === 1).length // 销售中
      shopStats[2].value = goods.filter(g => g.status === 0).length // 已下架
      shopStats[3].value = goods.filter(g => (g.stock || 0) < 10).length // 库存预警
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 生成图表数据
const generateChartData = (orders) => {
  const now = new Date()

  // 近 24 小时
  const dayData = Array(24).fill(0)
  orders.forEach(order => {
    const orderDate = new Date(order.created_at)
    const hoursDiff = Math.floor((now - orderDate) / (1000 * 60 * 60))
    if (hoursDiff >= 0 && hoursDiff < 24) {
      dayData[23 - hoursDiff]++
    }
  })
  orderChartData.day = dayData

  // 近 7 天
  const weekData = Array(7).fill(0)
  orders.forEach(order => {
    const orderDate = new Date(order.created_at)
    const daysDiff = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24))
    if (daysDiff >= 0 && daysDiff < 7) {
      weekData[6 - daysDiff]++
    }
  })
  orderChartData.week = weekData

  // 近 30 天
  const monthData = Array(30).fill(0)
  orders.forEach(order => {
    const orderDate = new Date(order.created_at)
    const daysDiff = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24))
    if (daysDiff >= 0 && daysDiff < 30) {
      monthData[29 - daysDiff]++
    }
  })
  orderChartData.month = monthData
}

onMounted(() => {
  fetchDashboardData()
})
</script>

<template>
  <div class="dashboard">
    <!-- 面包屑 -->
    <div class="page-header">
      <span class="page-title">后台首页</span>
    </div>

    <!-- 统计卡片 -->
    <n-grid :x-gap="16" :y-gap="16" :cols="4" class="stats-grid">
      <n-grid-item v-for="(stat, index) in statsData" :key="index">
        <n-card class="stat-card">
          <div class="stat-header">
            <span class="stat-title">{{ stat.title }}</span>
            <n-tag size="small" type="info">日</n-tag>
          </div>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-footer">
            <span class="stat-sub-title">{{ stat.subTitle }}</span>
            <span class="stat-sub-value">{{ stat.subValue }}</span>
          </div>
        </n-card>
      </n-grid-item>
    </n-grid>

    <!-- 快捷入口 -->
    <n-grid :x-gap="16" :y-gap="16" :cols="8" class="quick-links">
      <n-grid-item v-for="(link, index) in quickLinks" :key="index">
        <div class="quick-link-item" @click="handleQuickLink(link.path)">
          <div class="quick-link-icon" :style="{ backgroundColor: link.color + '20' }">
            <n-icon :size="24" :color="link.color">
              <component :is="link.icon" />
            </n-icon>
          </div>
          <span class="quick-link-name">{{ link.name }}</span>
        </div>
      </n-grid-item>
    </n-grid>

    <!-- 订单统计和店铺提示 -->
    <n-grid :x-gap="16" :y-gap="16" :cols="2" class="bottom-section">
      <n-grid-item>
        <n-card title="订单统计">
          <template #header-extra>
            <n-button-group size="small">
              <n-button
                :type="activeTab === 'month' ? 'primary' : 'default'"
                @click="activeTab = 'month'"
              >
                近1个月
              </n-button>
              <n-button
                :type="activeTab === 'week' ? 'primary' : 'default'"
                @click="activeTab = 'week'"
              >
                近1周
              </n-button>
              <n-button
                :type="activeTab === 'day' ? 'primary' : 'default'"
                @click="activeTab = 'day'"
              >
                近24小时
              </n-button>
            </n-button-group>
          </template>
          <div class="chart-container">
            <div class="chart-bars">
              <div
                v-for="(value, index) in chartData"
                :key="index"
                class="chart-bar"
                :style="{ height: (value / maxValue * 100) + '%' }"
              >
                <span class="chart-tooltip">{{ value }}</span>
              </div>
            </div>
            <div class="chart-labels">
              <template v-if="activeTab === 'week'">
                <span v-for="d in ['周一', '周二', '周三', '周四', '周五', '周六', '周日']" :key="'week-' + d">{{ d }}</span>
              </template>
              <template v-else-if="activeTab === 'day'">
                <span v-for="h in 24" :key="'day-' + h">{{ h }}h</span>
              </template>
              <template v-else>
                <span v-for="d in 30" :key="'month-' + d">{{ d }}</span>
              </template>
            </div>
          </div>
        </n-card>
      </n-grid-item>

      <n-grid-item>
        <n-card title="店铺及商品提示">
          <template #header-extra>
            <n-button text type="primary">店铺及商品提示</n-button>
          </template>
          <n-grid :cols="4" :y-gap="16">
            <n-grid-item v-for="(item, index) in shopStats" :key="index">
              <div class="shop-stat-item" @click="handleShopStat(item.path)">
                <n-statistic :label="item.label" :value="item.value" />
              </div>
            </n-grid-item>
          </n-grid>
        </n-card>
      </n-grid-item>
    </n-grid>
  </div>
</template>

<style scoped>
.dashboard {
  min-height: 100%;
}

.page-header {
  margin-bottom: 16px;
}

.page-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.stats-grid {
  margin-bottom: 16px;
}

.stat-card {
  height: 140px;
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.stat-title {
  font-size: 14px;
  color: #666;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.stat-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

.quick-links {
  margin-bottom: 16px;
  background: #fff;
  padding: 24px;
  border-radius: 4px;
}

.quick-link-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s;
}

.quick-link-item:hover {
  transform: translateY(-2px);
}

.quick-link-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.quick-link-name {
  font-size: 14px;
  color: #333;
}

.bottom-section {
  margin-bottom: 16px;
}

.chart-container {
  height: 220px;
  display: flex;
  flex-direction: column;
}

.chart-bars {
  flex: 1;
  display: flex;
  align-items: flex-end;
  gap: 4px;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
}

.chart-bar {
  flex: 1;
  background: linear-gradient(180deg, #1890ff 0%, #69c0ff 100%);
  border-radius: 2px 2px 0 0;
  min-height: 4px;
  position: relative;
  cursor: pointer;
  transition: all 0.2s;
}

.chart-bar:hover {
  background: linear-gradient(180deg, #096dd9 0%, #1890ff 100%);
}

.chart-tooltip {
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  background: #333;
  color: #fff;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s;
}

.chart-bar:hover .chart-tooltip {
  opacity: 1;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  padding-top: 8px;
  font-size: 11px;
  color: #999;
  overflow: hidden;
}

.chart-labels span {
  flex: 1;
  text-align: center;
}

.shop-stat-item {
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background 0.2s;
}

.shop-stat-item:hover {
  background: #f5f5f5;
}
</style>
