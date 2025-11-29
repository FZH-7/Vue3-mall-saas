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
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const showModal = ref(false)
const modalTitle = ref('添加分类')
const formRef = ref(null)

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
      return h(NTag, { type: row.status ? 'success' : 'default' }, { default: () => row.status ? '启用' : '禁用' })
    }
  },
  { title: '创建时间', key: 'createTime', width: 180 },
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
            default: () => '确定删除该分类吗？'
          })
        ]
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
    <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" style="width: 500px">
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="80px">
        <n-form-item label="分类名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入分类名称" />
        </n-form-item>
        <n-form-item label="排序" path="sort">
          <n-input-number v-model:value="formData.sort" :min="0" style="width: 100%" />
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
.category-list {
  height: 100%;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
