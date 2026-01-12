<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NButton,
  NTag,
  NFormItem,
  NInput,
  NInputNumber,
  NSwitch,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'
import { DataTable, FormModal, StatusTag, ActionButtons } from '@/components/common'

const message = useMessage()
const loading = ref(false)

const showModal = ref(false)
const modalTitle = ref('添加会员等级')

const formData = reactive({
  id: null,
  name: '',
  level: 1,
  discount: 100,
  minPoints: 0,
  description: '',
  status: true
})

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  {
    title: '等级',
    key: 'level',
    width: 80,
    render(row) {
      return h(NTag, { type: 'info', round: true }, { default: () => `Lv.${row.level}` })
    }
  },
  { title: '等级名称', key: 'name', width: 150 },
  {
    title: '折扣',
    key: 'discount',
    width: 100,
    render(row) {
      return h(NTag, { type: 'warning' }, { default: () => `${row.discount / 10}折` })
    }
  },
  { title: '所需积分', key: 'minPoints', width: 120 },
  { title: '会员数量', key: 'userCount', width: 100 },
  { title: '等级说明', key: 'description', ellipsis: { tooltip: true } },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(StatusTag, { status: row.status, activeText: '启用', inactiveText: '禁用' })
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(ActionButtons, {
        row,
        deleteConfirmText: '确定删除该等级吗？',
        onEdit: handleEdit,
        onDelete: handleDelete
      })
    }
  }
]

const tableData = ref([])

const fetchLevels = async () => {
  loading.value = true
  try {
    // 获取会员等级及其关联的用户数量
    const { data, error } = await supabase
      .from('member_levels')
      .select('*, users(count)')
      .order('sort', { ascending: true })
    if (error) throw error
    tableData.value = data.map((item, index) => ({
      ...item,
      level: index + 1,
      discount: Math.round(item.discount * 100),
      minPoints: item.min_points,
      description: item.benefits,
      userCount: item.users?.[0]?.count || 0
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取会员等级失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchLevels())

const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  itemCount: 4
})

const handleAdd = () => {
  modalTitle.value = '添加会员等级'
  Object.assign(formData, {
    id: null,
    name: '',
    level: tableData.value.length + 1,
    discount: 100,
    minPoints: 0,
    description: '',
    status: true
  })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑会员等级'
  Object.assign(formData, row)
  showModal.value = true
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('member_levels').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchLevels()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    const payload = {
      name: formData.name,
      min_points: formData.minPoints,
      discount: formData.discount / 100,
      benefits: formData.description,
      sort: formData.level,
      status: formData.status
    }
    if (formData.id) {
      const { error } = await supabase.from('member_levels').update(payload).eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase.from('member_levels').insert(payload)
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchLevels()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}
</script>

<template>
  <div class="level-list">
    <n-card title="会员等级">
      <!-- 操作栏 -->
      <div class="action-bar">
        <n-button type="primary" @click="handleAdd">添加等级</n-button>
      </div>

      <!-- 表格 -->
      <DataTable
        :columns="columns"
        :data="tableData"
        :loading="loading"
        :pagination="pagination"
      />
    </n-card>

    <!-- 添加/编辑弹窗 -->
    <FormModal
      v-model:show="showModal"
      :title="modalTitle"
      width="550px"
      @submit="handleSubmit"
    >
      <n-form-item label="等级名称" path="name">
        <n-input v-model:value="formData.name" placeholder="请输入等级名称" />
      </n-form-item>
      <n-form-item label="等级" path="level">
        <n-input-number v-model:value="formData.level" :min="1" style="width: 100%" />
      </n-form-item>
      <n-form-item label="折扣" path="discount">
        <n-input-number v-model:value="formData.discount" :min="1" :max="100" style="width: 100%">
          <template #suffix>%（100为不打折）</template>
        </n-input-number>
      </n-form-item>
      <n-form-item label="所需积分" path="minPoints">
        <n-input-number v-model:value="formData.minPoints" :min="0" style="width: 100%" />
      </n-form-item>
      <n-form-item label="等级说明" path="description">
        <n-input v-model:value="formData.description" type="textarea" placeholder="请输入等级说明" />
      </n-form-item>
      <n-form-item label="状态" path="status">
        <n-switch v-model:value="formData.status" />
      </n-form-item>
    </FormModal>
  </div>
</template>

<style scoped>
.level-list {
  height: 100%;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
