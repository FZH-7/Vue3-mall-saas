<script setup>
import { ref } from 'vue'
import {
  NCard,
  NGrid,
  NGridItem,
  NStatistic,
  NIcon,
  NButton,
  NButtonGroup,
  NSpace,
  NTag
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

const activeTab = ref('week')

const statsData = [
  { title: '支付订单', value: 49, subTitle: '总支付订单', subValue: 49, color: '#1890ff' },
  { title: '订单量', value: 555, subTitle: '转化率', subValue: '60%', color: '#1890ff' },
  { title: '销售额', value: 4, subTitle: '总销售额', subValue: '3.54', color: '#1890ff' },
  { title: '新增用户', value: 16, subTitle: '总用户', subValue: '16人', color: '#1890ff' }
]

const quickLinks = [
  { name: '用户', icon: PersonOutline, color: '#1890ff' },
  { name: '商品', icon: CartOutline, color: '#52c41a' },
  { name: '订单', icon: ReceiptOutline, color: '#faad14' },
  { name: '评价', icon: ChatbubbleOutline, color: '#13c2c2' },
  { name: '图库', icon: ImagesOutline, color: '#722ed1' },
  { name: '公告', icon: MegaphoneOutline, color: '#eb2f96' },
  { name: '配置', icon: SettingsOutline, color: '#fa541c' },
  { name: '优惠券', icon: GiftOutline, color: '#fadb14' }
]

const shopStats = [
  { label: '审核中', value: 1 },
  { label: '销售中', value: 10 },
  { label: '已下架', value: 0 },
  { label: '库存预警', value: 0 }
]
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
        <div class="quick-link-item">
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
          <div class="chart-placeholder">
            <div class="chart-area">
              <!-- 图表占位 -->
              <div class="chart-line"></div>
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
              <n-statistic :label="item.label" :value="item.value" />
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

.chart-placeholder {
  height: 200px;
  display: flex;
  align-items: flex-end;
  padding: 20px 0;
}

.chart-area {
  width: 100%;
  height: 100%;
  position: relative;
}

.chart-line {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, #1890ff 0%, #52c41a 100%);
}
</style>
