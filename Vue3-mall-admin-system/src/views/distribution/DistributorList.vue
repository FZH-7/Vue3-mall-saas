<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NInput,
  NSelect,
  NAvatar,
  NTag,
  NPopconfirm,
  NModal,
  NDescriptions,
  NDescriptionsItem,
  NStatistic,
  NGrid,
  NGridItem,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const searchForm = reactive({
  keyword: '',
  status: null,
  level: null
})

const statusOptions = [
  { label: '全部', value: null },
  { label: '正常', value: 1 },
  { label: '禁用', value: 0 },
  { label: '待审核', value: 2 }
]

const levelOptions = [
  { label: '全部', value: null },
  { label: '一级分销员', value: 1 },
  { label: '二级分销员', value: 2 },
  { label: '三级分销员', value: 3 }
]

const showDetailModal = ref(false)
const currentDistributor = ref(null)

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  {
    title: '分销员',
    key: 'user',
    width: 180,
    render(row) {
      return h('div', { style: 'display: flex; align-items: center; gap: 12px;' }, [
        h(NAvatar, { src: row.avatar, round: true, size: 40 }),
        h('div', {}, [
          h('div', { style: 'font-weight: 500;' }, row.nickname),
          h('div', { style: 'font-size: 12px; color: #999;' }, row.phone)
        ])
      ])
    }
  },
  {
    title: '等级',
    key: 'level',
    width: 120,
    render(row) {
      const levels = { 1: '一级分销员', 2: '二级分销员', 3: '三级分销员' }
      const colors = { 1: 'error', 2: 'warning', 3: 'info' }
      return h(NTag, { type: colors[row.level] }, { default: () => levels[row.level] })
    }
  },
  { title: '下级人数', key: 'subCount', width: 100 },
  { title: '累计佣金', key: 'totalCommission', width: 120, render: (row) => `¥${row.totalCommission.toFixed(2)}` },
  { title: '可提现', key: 'availableCommission', width: 100, render: (row) => `¥${row.availableCommission.toFixed(2)}` },
  { title: '订单数', key: 'orderCount', width: 80 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      const statusMap = { 0: { text: '禁用', type: 'default' }, 1: { text: '正常', type: 'success' }, 2: { text: '待审核', type: 'warning' } }
      const s = statusMap[row.status]
      return h(NTag, { type: s.type }, { default: () => s.text })
    }
  },
  { title: '加入时间', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      const buttons = [
        h(NButton, { size: 'small', type: 'primary', onClick: () => handleDetail(row) }, { default: () => '详情' })
      ]
      if (row.status === 2) {
        buttons.push(h(NButton, { size: 'small', type: 'success', onClick: () => handleApprove(row) }, { default: () => '通过' }))
        buttons.push(h(NButton, { size: 'small', type: 'warning', onClick: () => handleReject(row) }, { default: () => '拒绝' }))
      } else if (row.status === 1) {
        buttons.push(h(NButton, { size: 'small', type: 'warning', onClick: () => handleDisable(row) }, { default: () => '禁用' }))
      } else {
        buttons.push(h(NButton, { size: 'small', type: 'success', onClick: () => handleEnable(row) }, { default: () => '启用' }))
      }
      return h(NSpace, {}, { default: () => buttons })
    }
  }
]

const tableData = ref([])

const fetchDistributors = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('distributors').select('*, users(nickname, phone, avatar)').order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      nickname: item.users?.nickname || '用户',
      phone: item.users?.phone || '-',
      avatar: item.users?.avatar || 'https://picsum.photos/100',
      subCount: item.sub_count || 0,
      totalCommission: Number(item.total_commission) || 0,
      availableCommission: Number(item.available_commission) || 0,
      orderCount: item.order_count || 0,
      createTime: new Date(item.created_at).toLocaleString()
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取分销员失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchDistributors())

const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  itemCount: 5
})

const handleSearch = async () => {
  loading.value = true
  try {
    let query = supabase.from('distributors').select('*, users(nickname, phone, avatar)')
    if (searchForm.status !== null) query = query.eq('status', searchForm.status)
    if (searchForm.level !== null) query = query.eq('level', searchForm.level)
    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({ ...item, nickname: item.users?.nickname || '用户', phone: item.users?.phone || '-', avatar: item.users?.avatar || 'https://picsum.photos/100', subCount: item.sub_count || 0, totalCommission: Number(item.total_commission) || 0, availableCommission: Number(item.available_commission) || 0, orderCount: item.order_count || 0, createTime: new Date(item.created_at).toLocaleString() }))
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleDetail = (row) => {
  currentDistributor.value = row
  showDetailModal.value = true
}

const handleApprove = async (row) => {
  try {
    const { error } = await supabase.from('distributors').update({ status: 1 }).eq('id', row.id)
    if (error) throw error
    row.status = 1
    message.success('审核通过')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleReject = async (row) => {
  try {
    const { error } = await supabase.from('distributors').update({ status: 0 }).eq('id', row.id)
    if (error) throw error
    row.status = 0
    message.success('已拒绝')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleDisable = async (row) => {
  try {
    const { error } = await supabase.from('distributors').update({ status: 0 }).eq('id', row.id)
    if (error) throw error
    row.status = 0
    message.success('已禁用')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleEnable = async (row) => {
  try {
    const { error } = await supabase.from('distributors').update({ status: 1 }).eq('id', row.id)
    if (error) throw error
    row.status = 1
    message.success('已启用')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const getLevelText = (level) => {
  const map = { 1: '一级分销员', 2: '二级分销员', 3: '三级分销员' }
  return map[level]
}
</script>

<template>
  <div class="distributor-list">
    <n-card title="分销员管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.keyword" placeholder="昵称/手机号" clearable style="width: 160px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="状态" style="width: 120px" />
          <n-select v-model:value="searchForm.level" :options="levelOptions" placeholder="等级" style="width: 140px" />
          <n-button type="primary" @click="handleSearch">搜索</n-button>
          <n-button @click="searchForm.keyword = ''; searchForm.status = null; searchForm.level = null">重置</n-button>
        </n-space>
      </div>

      <!-- 表格 -->
      <n-spin :show="loading">
        <n-data-table
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          striped
        />
      </n-spin>
    </n-card>

    <!-- 详情弹窗 -->
    <n-modal v-model:show="showDetailModal" preset="card" title="分销员详情" style="width: 650px">
      <template v-if="currentDistributor">
        <div class="detail-header">
          <n-avatar :src="currentDistributor.avatar" round :size="64" />
          <div class="detail-info">
            <div class="name">{{ currentDistributor.nickname }}</div>
            <div class="phone">{{ currentDistributor.phone }}</div>
            <n-tag :type="currentDistributor.level === 1 ? 'error' : currentDistributor.level === 2 ? 'warning' : 'info'">
              {{ getLevelText(currentDistributor.level) }}
            </n-tag>
          </div>
        </div>

        <n-grid :cols="4" :y-gap="16" style="margin: 24px 0;">
          <n-grid-item>
            <n-statistic label="下级人数" :value="currentDistributor.subCount" />
          </n-grid-item>
          <n-grid-item>
            <n-statistic label="累计佣金">
              <template #prefix>¥</template>
              {{ currentDistributor.totalCommission.toFixed(2) }}
            </n-statistic>
          </n-grid-item>
          <n-grid-item>
            <n-statistic label="可提现">
              <template #prefix>¥</template>
              {{ currentDistributor.availableCommission.toFixed(2) }}
            </n-statistic>
          </n-grid-item>
          <n-grid-item>
            <n-statistic label="订单数" :value="currentDistributor.orderCount" />
          </n-grid-item>
        </n-grid>

        <n-descriptions :column="2" label-placement="left" bordered>
          <n-descriptions-item label="加入时间">{{ currentDistributor.createTime }}</n-descriptions-item>
          <n-descriptions-item label="状态">{{ currentDistributor.status === 1 ? '正常' : currentDistributor.status === 0 ? '禁用' : '待审核' }}</n-descriptions-item>
        </n-descriptions>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.distributor-list {
  height: 100%;
}

.search-bar {
  margin-bottom: 16px;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.detail-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-info .name {
  font-size: 18px;
  font-weight: 500;
}

.detail-info .phone {
  color: #999;
  font-size: 14px;
}
</style>
