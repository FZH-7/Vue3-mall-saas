<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NInput,
  NSelect,
  NTag,
  NModal,
  NDescriptions,
  NDescriptionsItem,
  NTimeline,
  NTimelineItem,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const searchForm = reactive({
  orderNo: '',
  status: null
})

const statusOptions = [
  { label: '全部', value: null },
  { label: '待付款', value: 0 },
  { label: '待发货', value: 1 },
  { label: '待收货', value: 2 },
  { label: '已完成', value: 3 },
  { label: '已取消', value: 4 }
]

const showDetailModal = ref(false)
const currentOrder = ref(null)

const columns = [
  { title: '订单号', key: 'orderNo', width: 180 },
  {
    title: '商品信息',
    key: 'goods',
    width: 250,
    render(row) {
      return h('div', { style: 'display: flex; flex-direction: column; gap: 4px;' },
        row.goods.map(g => h('div', { style: 'font-size: 13px;' }, `${g.name} x${g.quantity}`))
      )
    }
  },
  { title: '买家', key: 'buyer', width: 100 },
  { title: '订单金额', key: 'totalAmount', width: 100, render: (row) => `¥${row.totalAmount.toFixed(2)}` },
  { title: '实付金额', key: 'payAmount', width: 100, render: (row) => `¥${row.payAmount.toFixed(2)}` },
  {
    title: '订单状态',
    key: 'status',
    width: 100,
    render(row) {
      const statusMap = {
        0: { text: '待付款', type: 'warning' },
        1: { text: '待发货', type: 'info' },
        2: { text: '待收货', type: 'primary' },
        3: { text: '已完成', type: 'success' },
        4: { text: '已取消', type: 'default' }
      }
      const s = statusMap[row.status]
      return h(NTag, { type: s.type }, { default: () => s.text })
    }
  },
  { title: '下单时间', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      const buttons = [
        h(NButton, { size: 'small', type: 'primary', onClick: () => handleDetail(row) }, { default: () => '详情' })
      ]
      if (row.status === 1) {
        buttons.push(h(NButton, { size: 'small', type: 'success', onClick: () => handleShip(row) }, { default: () => '发货' }))
      }
      if (row.status === 0) {
        buttons.push(h(NButton, { size: 'small', type: 'error', onClick: () => handleCancel(row) }, { default: () => '取消' }))
      }
      return h(NSpace, {}, { default: () => buttons })
    }
  }
]

const tableData = ref([])

const fetchOrders = async () => {
  loading.value = true
  try {
    // 获取订单及关联的用户和订单商品明细
    const { data, error } = await supabase
      .from('orders')
      .select('*, users(nickname), order_items(goods_name, quantity, price)')
      .order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      orderNo: item.order_no,
      goods: item.order_items?.length > 0
        ? item.order_items.map(oi => ({ name: oi.goods_name, quantity: oi.quantity, price: oi.price }))
        : [{ name: '暂无商品', quantity: 0 }],
      buyer: item.users?.nickname || '用户',
      totalAmount: Number(item.total_amount),
      payAmount: Number(item.pay_amount),
      address: item.receiver_address,
      phone: item.receiver_phone,
      createTime: new Date(item.created_at).toLocaleString()
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取订单失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchOrders())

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
    let query = supabase.from('orders').select('*, users(nickname), order_items(goods_name, quantity, price)')
    if (searchForm.orderNo) {
      query = query.ilike('order_no', `%${searchForm.orderNo}%`)
    }
    if (searchForm.status !== null) {
      query = query.eq('status', searchForm.status)
    }
    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      orderNo: item.order_no,
      goods: item.order_items?.length > 0
        ? item.order_items.map(oi => ({ name: oi.goods_name, quantity: oi.quantity, price: oi.price }))
        : [{ name: '暂无商品', quantity: 0 }],
      buyer: item.users?.nickname || '用户',
      totalAmount: Number(item.total_amount),
      payAmount: Number(item.pay_amount),
      address: item.receiver_address,
      phone: item.receiver_phone,
      createTime: new Date(item.created_at).toLocaleString()
    }))
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleDetail = (row) => {
  currentOrder.value = row
  showDetailModal.value = true
}

const handleShip = async (row) => {
  try {
    const { error } = await supabase.from('orders').update({ status: 2, ship_time: new Date().toISOString() }).eq('id', row.id)
    if (error) throw error
    row.status = 2
    message.success('发货成功')
  } catch (error) {
    message.error('发货失败: ' + error.message)
  }
}

const handleCancel = async (row) => {
  try {
    const { error } = await supabase.from('orders').update({ status: 4 }).eq('id', row.id)
    if (error) throw error
    row.status = 4
    message.success('订单已取消')
  } catch (error) {
    message.error('取消失败: ' + error.message)
  }
}

const getStatusText = (status) => {
  const map = { 0: '待付款', 1: '待发货', 2: '待收货', 3: '已完成', 4: '已取消' }
  return map[status]
}
</script>

<template>
  <div class="order-list">
    <n-card title="订单管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.orderNo" placeholder="订单号" clearable style="width: 200px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="订单状态" style="width: 120px" />
          <n-button type="primary" @click="handleSearch">搜索</n-button>
          <n-button @click="searchForm.orderNo = ''; searchForm.status = null">重置</n-button>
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

    <!-- 订单详情弹窗 -->
    <n-modal v-model:show="showDetailModal" preset="card" title="订单详情" style="width: 650px">
      <template v-if="currentOrder">
        <n-descriptions :column="2" label-placement="left" bordered>
          <n-descriptions-item label="订单号">{{ currentOrder.orderNo }}</n-descriptions-item>
          <n-descriptions-item label="订单状态">{{ getStatusText(currentOrder.status) }}</n-descriptions-item>
          <n-descriptions-item label="买家">{{ currentOrder.buyer }}</n-descriptions-item>
          <n-descriptions-item label="联系电话">{{ currentOrder.phone }}</n-descriptions-item>
          <n-descriptions-item label="收货地址" :span="2">{{ currentOrder.address }}</n-descriptions-item>
          <n-descriptions-item label="订单金额">¥{{ currentOrder.totalAmount.toFixed(2) }}</n-descriptions-item>
          <n-descriptions-item label="实付金额">¥{{ currentOrder.payAmount.toFixed(2) }}</n-descriptions-item>
          <n-descriptions-item label="下单时间" :span="2">{{ currentOrder.createTime }}</n-descriptions-item>
        </n-descriptions>

        <div style="margin-top: 16px;">
          <h4 style="margin-bottom: 12px;">商品信息</h4>
          <div v-for="(g, i) in currentOrder.goods" :key="i" style="padding: 8px 0; border-bottom: 1px solid #eee;">
            {{ g.name }} x {{ g.quantity }}
          </div>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.order-list {
  height: 100%;
}

.search-bar {
  margin-bottom: 16px;
}
</style>
