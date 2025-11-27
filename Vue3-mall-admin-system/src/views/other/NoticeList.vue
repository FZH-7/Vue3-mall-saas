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
  NPopconfirm,
  NModal,
  NForm,
  NFormItem,
  NSwitch,
  NInputNumber,
  useMessage,
  NSpin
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
  { label: '已发布', value: 1 },
  { label: '草稿', value: 0 }
]

const showModal = ref(false)
const modalTitle = ref('添加公告')
const formRef = ref(null)

const formData = reactive({
  id: null,
  title: '',
  content: '',
  sort: 0,
  isTop: false,
  status: true
})

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  { title: '公告标题', key: 'title', ellipsis: { tooltip: true } },
  {
    title: '置顶',
    key: 'isTop',
    width: 80,
    render(row) {
      return h(NTag, { type: row.isTop ? 'warning' : 'default', size: 'small' }, { default: () => row.isTop ? '是' : '否' })
    }
  },
  { title: '排序', key: 'sort', width: 80 },
  { title: '浏览量', key: 'views', width: 100 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status ? 'success' : 'default' }, { default: () => row.status ? '已发布' : '草稿' })
    }
  },
  { title: '发布时间', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(NSpace, {}, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
          h(NButton, { size: 'small', type: row.status ? 'warning' : 'success', onClick: () => handleToggleStatus(row) }, { default: () => row.status ? '下架' : '发布' }),
          h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该公告吗？'
          })
        ]
      })
    }
  }
]

const tableData = ref([])

const fetchNotices = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('notices').select('*').order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      isTop: item.is_top,
      createTime: new Date(item.created_at).toLocaleString()
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取公告失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchNotices())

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
    let query = supabase.from('notices').select('*')
    if (searchForm.keyword) query = query.ilike('title', `%${searchForm.keyword}%`)
    if (searchForm.status !== null) query = query.eq('status', searchForm.status === 1)
    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({ ...item, isTop: item.is_top, createTime: new Date(item.created_at).toLocaleString() }))
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  modalTitle.value = '添加公告'
  Object.assign(formData, { id: null, title: '', content: '', sort: 0, isTop: false, status: true })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑公告'
  Object.assign(formData, row)
  showModal.value = true
}

const handleToggleStatus = async (row) => {
  try {
    const { error } = await supabase.from('notices').update({ status: !row.status }).eq('id', row.id)
    if (error) throw error
    row.status = !row.status
    message.success(row.status ? '已发布' : '已下架')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('notices').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchNotices()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = () => {
  if (formData.id) {
    const index = tableData.value.findIndex(item => item.id === formData.id)
    if (index > -1) {
      tableData.value[index] = { ...formData }
    }
    message.success('编辑成功')
  } else {
    tableData.value.unshift({
      ...formData,
      id: Date.now(),
      views: 0,
      createTime: new Date().toLocaleString()
    })
    message.success('添加成功')
  }
  showModal.value = false
}
</script>

<template>
  <div class="notice-list">
    <n-card title="公告管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.keyword" placeholder="公告标题" clearable style="width: 200px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="状态" style="width: 120px" />
          <n-button type="primary" @click="handleSearch">搜索</n-button>
          <n-button @click="searchForm.keyword = ''; searchForm.status = null">重置</n-button>
        </n-space>
        <n-button type="primary" @click="handleAdd">添加公告</n-button>
      </div>

      <!-- 表格 -->
      <n-data-table
        :columns="columns"
        :data="tableData"
        :pagination="pagination"
        :bordered="false"
        striped
      />
    </n-card>

    <!-- 添加/编辑弹窗 -->
    <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" style="width: 600px">
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="80px">
        <n-form-item label="公告标题" path="title">
          <n-input v-model:value="formData.title" placeholder="请输入公告标题" />
        </n-form-item>
        <n-form-item label="公告内容" path="content">
          <n-input v-model:value="formData.content" type="textarea" :rows="6" placeholder="请输入公告内容" />
        </n-form-item>
        <n-form-item label="排序" path="sort">
          <n-input-number v-model:value="formData.sort" :min="0" style="width: 100%" />
        </n-form-item>
        <n-form-item label="置顶" path="isTop">
          <n-switch v-model:value="formData.isTop" />
        </n-form-item>
        <n-form-item label="立即发布" path="status">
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
.notice-list {
  height: 100%;
}

.search-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
