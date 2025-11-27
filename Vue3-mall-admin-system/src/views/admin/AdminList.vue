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
  NSwitch,
  useMessage,
  NSpin
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const searchForm = reactive({
  keyword: '',
  status: null,
  role: null
})

const statusOptions = [
  { label: '全部', value: null },
  { label: '正常', value: 1 },
  { label: '禁用', value: 0 }
]

const roleOptions = [
  { label: '全部', value: null },
  { label: '超级管理员', value: 1 },
  { label: '运营管理员', value: 2 },
  { label: '客服', value: 3 }
]

const showModal = ref(false)
const modalTitle = ref('添加管理员')
const formRef = ref(null)

const formData = reactive({
  id: null,
  username: '',
  nickname: '',
  phone: '',
  email: '',
  role: 2,
  status: true
})

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  {
    title: '管理员',
    key: 'admin',
    width: 200,
    render(row) {
      return h('div', { style: 'display: flex; align-items: center; gap: 12px;' }, [
        h(NAvatar, { src: row.avatar, round: true, size: 40 }),
        h('div', {}, [
          h('div', { style: 'font-weight: 500;' }, row.nickname),
          h('div', { style: 'font-size: 12px; color: #999;' }, row.username)
        ])
      ])
    }
  },
  { title: '手机号', key: 'phone', width: 130 },
  { title: '邮箱', key: 'email', width: 180 },
  {
    title: '角色',
    key: 'role',
    width: 120,
    render(row) {
      const roles = { 1: '超级管理员', 2: '运营管理员', 3: '客服' }
      const colors = { 1: 'error', 2: 'warning', 3: 'info' }
      return h(NTag, { type: colors[row.role] }, { default: () => roles[row.role] })
    }
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status ? 'success' : 'default' }, { default: () => row.status ? '正常' : '禁用' })
    }
  },
  { title: '最后登录', key: 'lastLogin', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(NSpace, {}, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
          h(NButton, { size: 'small', type: row.status ? 'warning' : 'success', onClick: () => handleToggleStatus(row) }, { default: () => row.status ? '禁用' : '启用' }),
          row.role !== 1 ? h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该管理员吗？'
          }) : null
        ].filter(Boolean)
      })
    }
  }
]

const tableData = ref([])

const fetchAdmins = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('admins').select('*, roles(name)').order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      role: item.role_id,
      roleName: item.roles?.name || '-',
      lastLogin: item.last_login ? new Date(item.last_login).toLocaleString() : '-'
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取管理员失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchAdmins())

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
    let query = supabase.from('admins').select('*, roles(name)')
    if (searchForm.keyword) query = query.or(`username.ilike.%${searchForm.keyword}%,nickname.ilike.%${searchForm.keyword}%`)
    if (searchForm.status !== null) query = query.eq('status', searchForm.status === 1)
    if (searchForm.role !== null) query = query.eq('role_id', searchForm.role)
    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({ ...item, role: item.role_id, roleName: item.roles?.name || '-', lastLogin: item.last_login ? new Date(item.last_login).toLocaleString() : '-' }))
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  modalTitle.value = '添加管理员'
  Object.assign(formData, { id: null, username: '', nickname: '', phone: '', email: '', role: 2, status: true })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑管理员'
  Object.assign(formData, { ...row, status: row.status })
  showModal.value = true
}

const handleToggleStatus = async (row) => {
  if (row.role === 1) { message.warning('无法禁用超级管理员'); return }
  try {
    const { error } = await supabase.from('admins').update({ status: !row.status }).eq('id', row.id)
    if (error) throw error
    row.status = !row.status
    message.success(row.status ? '已启用' : '已禁用')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('admins').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchAdmins()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    const payload = { username: formData.username, nickname: formData.nickname, phone: formData.phone, email: formData.email, role_id: formData.role, status: formData.status }
    if (formData.id) {
      const { error } = await supabase.from('admins').update(payload).eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase.from('admins').insert({ ...payload, avatar: 'https://picsum.photos/100' })
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchAdmins()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}
</script>

<template>
  <div class="admin-list">
    <n-card title="管理员管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.keyword" placeholder="用户名/昵称" clearable style="width: 160px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="状态" style="width: 100px" />
          <n-select v-model:value="searchForm.role" :options="roleOptions" placeholder="角色" style="width: 130px" />
          <n-button type="primary" @click="handleSearch">搜索</n-button>
          <n-button @click="searchForm.keyword = ''; searchForm.status = null; searchForm.role = null">重置</n-button>
        </n-space>
        <n-button type="primary" @click="handleAdd">添加管理员</n-button>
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
        <n-form-item label="用户名" path="username">
          <n-input v-model:value="formData.username" placeholder="请输入用户名" :disabled="!!formData.id" />
        </n-form-item>
        <n-form-item label="昵称" path="nickname">
          <n-input v-model:value="formData.nickname" placeholder="请输入昵称" />
        </n-form-item>
        <n-form-item label="手机号" path="phone">
          <n-input v-model:value="formData.phone" placeholder="请输入手机号" />
        </n-form-item>
        <n-form-item label="邮箱" path="email">
          <n-input v-model:value="formData.email" placeholder="请输入邮箱" />
        </n-form-item>
        <n-form-item label="角色" path="role">
          <n-select v-model:value="formData.role" :options="roleOptions.slice(1)" />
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
.admin-list {
  height: 100%;
}

.search-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
