<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NTag,
  NPopconfirm,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSwitch,
  NDynamicTags,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const showModal = ref(false)
const modalTitle = ref('添加规格')
const formRef = ref(null)

const formData = reactive({
  id: null,
  name: '',
  values: [],
  sort: 0,
  status: true
})

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  { title: '规格名称', key: 'name', width: 150 },
  {
    title: '规格值',
    key: 'values',
    render(row) {
      return h(NSpace, { size: 'small' }, {
        default: () => row.values.map(v => h(NTag, { type: 'info', size: 'small' }, { default: () => v }))
      })
    }
  },
  { title: '排序', key: 'sort', width: 80 },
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
            default: () => '确定删除该规格吗？'
          })
        ]
      })
    }
  }
]

const tableData = ref([])

const fetchSpecs = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('specifications')
      .select('*')
      .order('sort', { ascending: true })

    if (error) throw error

    tableData.value = data.map(item => ({
      ...item,
      values: item.values || [],
      createTime: new Date(item.created_at).toLocaleString()
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取规格失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSpecs()
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  itemCount: 5
})

const handleAdd = () => {
  modalTitle.value = '添加规格'
  Object.assign(formData, { id: null, name: '', values: [], sort: 0, status: true })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑规格'
  Object.assign(formData, { ...row, values: [...row.values] })
  showModal.value = true
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('specifications').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchSpecs()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    if (formData.id) {
      const { error } = await supabase
        .from('specifications')
        .update({ name: formData.name, values: formData.values, sort: formData.sort, status: formData.status })
        .eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase
        .from('specifications')
        .insert({ name: formData.name, values: formData.values, sort: formData.sort, status: formData.status })
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchSpecs()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}
</script>

<template>
  <div class="spec-list">
    <n-card title="规格管理">
      <!-- 操作栏 -->
      <div class="action-bar">
        <n-button type="primary" @click="handleAdd">添加规格</n-button>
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
        <n-form-item label="规格名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入规格名称" />
        </n-form-item>
        <n-form-item label="规格值" path="values">
          <n-dynamic-tags v-model:value="formData.values" />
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
.spec-list {
  height: 100%;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
