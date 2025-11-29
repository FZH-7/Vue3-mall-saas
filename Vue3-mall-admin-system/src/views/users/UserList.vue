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
  NForm,
  NFormItem,
  NInputNumber,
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
  { label: '禁用', value: 0 }
]

const levelOptions = ref([
  { label: '全部', value: null }
])

// 获取会员等级列表
const fetchLevels = async () => {
  try {
    const { data, error } = await supabase
      .from('member_levels')
      .select('id, name')
      .eq('status', true)
      .order('sort', { ascending: true })
    if (error) throw error
    levelOptions.value = [
      { label: '全部', value: null },
      ...data.map(item => ({ label: item.name, value: item.id }))
    ]
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const showModal = ref(false)
const modalTitle = ref('编辑用户')
const formRef = ref(null)

const formData = reactive({
  id: null,
  nickname: '',
  phone: '',
  level: 1,
  balance: 0,
  status: 1
})

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  {
    title: '用户信息',
    key: 'userInfo',
    width: 200,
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
    title: '会员等级',
    key: 'level',
    width: 120,
    render(row) {
      const levels = { 1: '普通会员', 2: '黄金会员', 3: '钻石会员' }
      const colors = { 1: 'default', 2: 'warning', 3: 'info' }
      return h(NTag, { type: colors[row.level] }, { default: () => levels[row.level] })
    }
  },
  { title: '余额', key: 'balance', width: 100, render: (row) => `¥${row.balance.toFixed(2)}` },
  { title: '消费总额', key: 'totalSpent', width: 120, render: (row) => `¥${row.totalSpent.toFixed(2)}` },
  { title: '订单数', key: 'orderCount', width: 80 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status === 1 ? 'success' : 'error' }, { default: () => row.status === 1 ? '正常' : '禁用' })
    }
  },
  { title: '注册时间', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(NSpace, {}, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
          h(NButton, { size: 'small', type: row.status === 1 ? 'warning' : 'success', onClick: () => handleToggleStatus(row) }, { default: () => row.status === 1 ? '禁用' : '启用' }),
          h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该用户吗？'
          })
        ]
      })
    }
  }
]

const tableData = ref([])

const fetchUsers = async () => {
  loading.value = true
  try {
    // 获取用户及其会员等级和订单统计
    const { data, error } = await supabase
      .from('users')
      .select('*, member_levels(name), orders(id, total_amount, status)')
      .order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => {
      const paidOrders = item.orders?.filter(o => o.status >= 1) || []
      return {
        ...item,
        level: item.level_id,
        levelName: item.member_levels?.name || '普通会员',
        totalSpent: paidOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0),
        orderCount: item.orders?.length || 0,
        status: item.status ? 1 : 0,
        createTime: new Date(item.created_at).toLocaleString()
      }
    })
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取用户失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchUsers()
  fetchLevels()
})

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
    let query = supabase.from('users').select('*, member_levels(name), orders(id, total_amount, status)')
    if (searchForm.keyword) {
      query = query.or(`nickname.ilike.%${searchForm.keyword}%,phone.ilike.%${searchForm.keyword}%`)
    }
    if (searchForm.status !== null) {
      query = query.eq('status', searchForm.status === 1)
    }
    if (searchForm.level !== null) {
      query = query.eq('level_id', searchForm.level)
    }
    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => {
      const paidOrders = item.orders?.filter(o => o.status >= 1) || []
      return {
        ...item,
        level: item.level_id,
        levelName: item.member_levels?.name || '普通会员',
        totalSpent: paidOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0),
        orderCount: item.orders?.length || 0,
        status: item.status ? 1 : 0,
        createTime: new Date(item.created_at).toLocaleString()
      }
    })
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleEdit = (row) => {
  modalTitle.value = '编辑用户'
  Object.assign(formData, row)
  showModal.value = true
}

const handleToggleStatus = async (row) => {
  try {
    const newStatus = row.status === 1 ? false : true
    const { error } = await supabase.from('users').update({ status: newStatus }).eq('id', row.id)
    if (error) throw error
    row.status = newStatus ? 1 : 0
    message.success(newStatus ? '已启用' : '已禁用')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('users').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchUsers()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    const { error } = await supabase.from('users').update({
      nickname: formData.nickname,
      phone: formData.phone,
      level_id: formData.level,
      balance: formData.balance
    }).eq('id', formData.id)
    if (error) throw error
    message.success('编辑成功')
    showModal.value = false
    fetchUsers()
  } catch (error) {
    message.error('编辑失败: ' + error.message)
  }
}
</script>

<template>
  <div class="user-list">
    <n-card title="用户管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.keyword" placeholder="用户名/手机号" clearable style="width: 180px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="状态" style="width: 120px" />
          <n-select v-model:value="searchForm.level" :options="levelOptions" placeholder="会员等级" style="width: 140px" />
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

    <!-- 编辑弹窗 -->
    <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" style="width: 500px">
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="80px">
        <n-form-item label="昵称" path="nickname">
          <n-input v-model:value="formData.nickname" placeholder="请输入昵称" />
        </n-form-item>
        <n-form-item label="手机号" path="phone">
          <n-input v-model:value="formData.phone" placeholder="请输入手机号" />
        </n-form-item>
        <n-form-item label="会员等级" path="level">
          <n-select v-model:value="formData.level" :options="levelOptions.slice(1)" placeholder="请选择会员等级" />
        </n-form-item>
        <n-form-item label="余额" path="balance">
          <n-input-number v-model:value="formData.balance" :min="0" :precision="2" style="width: 100%">
            <template #prefix>¥</template>
          </n-input-number>
        </n-form-item>
      </n-form>
      <template #action>
        <n-space>
          <n-button @click="showModal = false">取消</n-button>
          <n-button type="primary" @click="handleSubmit">确定</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.user-list {
  height: 100%;
}

.search-bar {
  margin-bottom: 16px;
}
</style>
