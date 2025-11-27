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
  NSelect,
  NIcon,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'
import {
  HomeOutline,
  GridOutline,
  PeopleOutline,
  ReceiptOutline,
  PersonOutline,
  SettingsOutline,
  AddOutline,
  CreateOutline,
  TrashOutline,
  EyeOutline
} from '@vicons/ionicons5'

const message = useMessage()
const loading = ref(false)

const showModal = ref(false)
const modalTitle = ref('添加权限')
const formRef = ref(null)

const formData = reactive({
  id: null,
  name: '',
  code: '',
  parentId: null,
  type: 1,
  icon: '',
  sort: 0,
  status: true
})

const typeOptions = [
  { label: '目录', value: 1 },
  { label: '菜单', value: 2 },
  { label: '按钮', value: 3 }
]

const parentOptions = [
  { label: '顶级权限', value: null },
  { label: '后台面板', value: 1 },
  { label: '商品管理', value: 2 },
  { label: '用户管理', value: 3 },
  { label: '订单管理', value: 4 },
  { label: '管理员管理', value: 5 },
  { label: '系统设置', value: 6 }
]

const columns = [
  {
    title: '权限名称',
    key: 'name',
    width: 200,
    render(row) {
      const indent = (row.level || 0) * 20
      return h('div', { style: `padding-left: ${indent}px; display: flex; align-items: center; gap: 8px;` }, [
        row.icon ? h(NIcon, { size: 16 }, { default: () => h(row.icon) }) : null,
        h('span', {}, row.name)
      ])
    }
  },
  { title: '权限标识', key: 'code', width: 180 },
  {
    title: '类型',
    key: 'type',
    width: 100,
    render(row) {
      const types = { 1: '目录', 2: '菜单', 3: '按钮' }
      const colors = { 1: 'info', 2: 'success', 3: 'warning' }
      return h(NTag, { type: colors[row.type], size: 'small' }, { default: () => types[row.type] })
    }
  },
  { title: '排序', key: 'sort', width: 80 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status ? 'success' : 'default', size: 'small' }, { default: () => row.status ? '启用' : '禁用' })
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
          row.type !== 3 ? h(NButton, { size: 'small', type: 'info', onClick: () => handleAddChild(row) }, { default: () => '添加' }) : null,
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
          h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该权限吗？'
          })
        ].filter(Boolean)
      })
    }
  }
]

const tableData = ref([])

const fetchPermissions = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('permissions').select('*').order('sort', { ascending: true })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      parentId: item.parent_id,
      level: item.parent_id ? 1 : 0,
      createTime: new Date(item.created_at).toLocaleString()
    }))
  } catch (error) {
    message.error('获取权限失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchPermissions())

const pagination = reactive({
  page: 1,
  pageSize: 50,
  showSizePicker: true,
  pageSizes: [20, 50, 100]
})

const handleAdd = () => {
  modalTitle.value = '添加权限'
  Object.assign(formData, { id: null, name: '', code: '', parentId: null, type: 1, icon: '', sort: 0, status: true })
  showModal.value = true
}

const handleAddChild = (row) => {
  modalTitle.value = '添加子权限'
  Object.assign(formData, { id: null, name: '', code: '', parentId: row.id, type: row.type === 1 ? 2 : 3, icon: '', sort: 0, status: true })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑权限'
  Object.assign(formData, { ...row, icon: '' })
  showModal.value = true
}

const handleDelete = async (row) => {
  const hasChildren = tableData.value.some(item => item.parentId === row.id)
  if (hasChildren) { message.warning('请先删除子权限'); return }
  try {
    const { error } = await supabase.from('permissions').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchPermissions()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    const payload = { name: formData.name, code: formData.code, parent_id: formData.parentId, type: formData.type, sort: formData.sort, status: formData.status }
    if (formData.id) {
      const { error } = await supabase.from('permissions').update(payload).eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase.from('permissions').insert(payload)
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchPermissions()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
  showModal.value = false
}
</script>

<template>
  <div class="permission-list">
    <n-card title="权限管理">
      <!-- 操作栏 -->
      <div class="action-bar">
        <n-button type="primary" @click="handleAdd">添加权限</n-button>
      </div>

      <!-- 表格 -->
      <n-data-table
        :columns="columns"
        :data="tableData"
        :pagination="pagination"
        :bordered="false"
        :row-key="row => row.id"
      />
    </n-card>

    <!-- 添加/编辑弹窗 -->
    <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" style="width: 500px">
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="80px">
        <n-form-item label="上级权限" path="parentId">
          <n-select v-model:value="formData.parentId" :options="parentOptions" placeholder="请选择上级权限" />
        </n-form-item>
        <n-form-item label="权限类型" path="type">
          <n-select v-model:value="formData.type" :options="typeOptions" />
        </n-form-item>
        <n-form-item label="权限名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入权限名称" />
        </n-form-item>
        <n-form-item label="权限标识" path="code">
          <n-input v-model:value="formData.code" placeholder="请输入权限标识（如：goods:add）" />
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
.permission-list {
  height: 100%;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
