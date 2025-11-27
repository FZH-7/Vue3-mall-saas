<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NInput,
  NTag,
  NPopconfirm,
  NModal,
  NForm,
  NFormItem,
  NInputNumber,
  NSwitch,
  NSelect,
  NDatePicker,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const searchForm = reactive({
  keyword: '',
  status: null
})

const statusOptions = [
  { label: '全部', value: null },
  { label: '进行中', value: 1 },
  { label: '已结束', value: 0 }
]

const typeOptions = [
  { label: '满减券', value: 1 },
  { label: '折扣券', value: 2 },
  { label: '无门槛券', value: 3 }
]

const showModal = ref(false)
const modalTitle = ref('添加优惠券')
const formRef = ref(null)

const formData = reactive({
  id: null,
  name: '',
  type: 1,
  value: 0,
  minAmount: 0,
  total: 0,
  startTime: null,
  endTime: null,
  status: true
})

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  { title: '优惠券名称', key: 'name', width: 150 },
  {
    title: '类型',
    key: 'type',
    width: 100,
    render(row) {
      const types = { 1: '满减券', 2: '折扣券', 3: '无门槛券' }
      const colors = { 1: 'warning', 2: 'info', 3: 'success' }
      return h(NTag, { type: colors[row.type] }, { default: () => types[row.type] })
    }
  },
  {
    title: '优惠内容',
    key: 'value',
    width: 150,
    render(row) {
      if (row.type === 1) return `满${row.minAmount}减${row.value}`
      if (row.type === 2) return `${row.value}折`
      return `减${row.value}元`
    }
  },
  { title: '发放数量', key: 'total', width: 100 },
  { title: '已领取', key: 'used', width: 80 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status ? 'success' : 'default' }, { default: () => row.status ? '进行中' : '已结束' })
    }
  },
  { title: '有效期', key: 'period', width: 200 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(NSpace, {}, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
          h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该优惠券吗？'
          })
        ]
      })
    }
  }
]

const tableData = ref([])

const fetchCoupons = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('id', { ascending: false })

    if (error) throw error

    tableData.value = data.map(item => ({
      ...item,
      minAmount: item.min_amount,
      period: `${item.start_time?.slice(0,10) || '-'} ~ ${item.end_time?.slice(0,10) || '-'}`
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取优惠券失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCoupons()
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
    let query = supabase.from('coupons').select('*')
    if (searchForm.keyword) {
      query = query.ilike('name', `%${searchForm.keyword}%`)
    }
    if (searchForm.status !== null) {
      query = query.eq('status', searchForm.status === 1)
    }
    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      minAmount: item.min_amount,
      period: `${item.start_time?.slice(0,10) || '-'} ~ ${item.end_time?.slice(0,10) || '-'}`
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  modalTitle.value = '添加优惠券'
  Object.assign(formData, {
    id: null,
    name: '',
    type: 1,
    value: 0,
    minAmount: 0,
    total: 0,
    startTime: null,
    endTime: null,
    status: true
  })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑优惠券'
  Object.assign(formData, row)
  showModal.value = true
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('coupons').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchCoupons()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    const payload = {
      name: formData.name,
      type: formData.type,
      value: formData.value,
      min_amount: formData.minAmount,
      total: formData.total,
      status: formData.status
    }
    if (formData.id) {
      const { error } = await supabase.from('coupons').update(payload).eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase.from('coupons').insert(payload)
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchCoupons()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}
</script>

<template>
  <div class="coupon-list">
    <n-card title="优惠券管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.keyword" placeholder="请输入优惠券名称" clearable style="width: 200px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="状态" style="width: 120px" />
          <n-button type="primary" @click="handleSearch">搜索</n-button>
          <n-button @click="searchForm.keyword = ''; searchForm.status = null">重置</n-button>
        </n-space>
        <n-button type="primary" @click="handleAdd">添加优惠券</n-button>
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

    <!-- 添加/编辑弹窗 -->
    <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" style="width: 550px">
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="100px">
        <n-form-item label="优惠券名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入优惠券名称" />
        </n-form-item>
        <n-form-item label="优惠券类型" path="type">
          <n-select v-model:value="formData.type" :options="typeOptions" />
        </n-form-item>
        <n-form-item v-if="formData.type === 1" label="最低消费" path="minAmount">
          <n-input-number v-model:value="formData.minAmount" :min="0" style="width: 100%">
            <template #suffix>元</template>
          </n-input-number>
        </n-form-item>
        <n-form-item :label="formData.type === 2 ? '折扣' : '优惠金额'" path="value">
          <n-input-number v-model:value="formData.value" :min="0" style="width: 100%">
            <template #suffix>{{ formData.type === 2 ? '折' : '元' }}</template>
          </n-input-number>
        </n-form-item>
        <n-form-item label="发放数量" path="total">
          <n-input-number v-model:value="formData.total" :min="0" style="width: 100%">
            <template #suffix>张</template>
          </n-input-number>
        </n-form-item>
        <n-form-item label="状态" path="status">
          <n-switch v-model:value="formData.status" />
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
.coupon-list {
  height: 100%;
}

.search-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
