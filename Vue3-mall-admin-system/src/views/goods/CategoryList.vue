<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NButton,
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
const modalTitle = ref('添加分类')

const formData = reactive({
  id: null,
  name: '',
  sort: 0,
  status: true
})

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  { title: '分类名称', key: 'name' },
  { title: '排序', key: 'sort', width: 100 },
  { title: '商品数量', key: 'goodsCount', width: 100 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(StatusTag, { status: row.status, activeText: '启用', inactiveText: '禁用' })
    }
  },
  { title: '创建时间', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(ActionButtons, {
        row,
        deleteConfirmText: '确定删除该分类吗？',
        onEdit: handleEdit,
        onDelete: handleDelete
      })
    }
  }
]

const tableData = ref([])

const fetchCategories = async () => {
  loading.value = true
  try {
    // 获取分类及其关联的商品数量
    const { data, error } = await supabase
      .from('categories')
      .select('*, goods(count)')
      .order('sort', { ascending: true })

    if (error) throw error

    tableData.value = data.map(item => ({
      ...item,
      goodsCount: item.goods?.[0]?.count || 0,
      createTime: new Date(item.created_at).toLocaleString()
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取分类失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCategories()
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  itemCount: 5
})

const handleAdd = () => {
  modalTitle.value = '添加分类'
  Object.assign(formData, { id: null, name: '', sort: 0, status: true })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑分类'
  Object.assign(formData, row)
  showModal.value = true
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('categories').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchCategories()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    if (formData.id) {
      const { error } = await supabase
        .from('categories')
        .update({ name: formData.name, sort: formData.sort, status: formData.status })
        .eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase
        .from('categories')
        .insert({ name: formData.name, sort: formData.sort, status: formData.status })
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchCategories()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}
</script>

<template>
  <div class="category-list">
    <n-card title="分类管理">
      <!-- 操作栏 -->
      <div class="action-bar">
        <n-button type="primary" @click="handleAdd">添加分类</n-button>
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
      @submit="handleSubmit"
    >
      <n-form-item label="分类名称" path="name">
        <n-input v-model:value="formData.name" placeholder="请输入分类名称" />
      </n-form-item>
      <n-form-item label="排序" path="sort">
        <n-input-number v-model:value="formData.sort" :min="0" style="width: 100%" />
      </n-form-item>
      <n-form-item label="状态" path="status">
        <n-switch v-model:value="formData.status" />
      </n-form-item>
    </FormModal>
  </div>
</template>

<style scoped>
.category-list {
  height: 100%;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
