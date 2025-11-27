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
  NTree,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const showModal = ref(false)
const modalTitle = ref('添加角色')
const formRef = ref(null)

const formData = reactive({
  id: null,
  name: '',
  code: '',
  sort: 0,
  description: '',
  permissions: [],
  status: true
})

// 权限树数据
const permissionTree = [
  {
    key: 'dashboard',
    label: '后台面板',
    children: [
      { key: 'dashboard:view', label: '查看主控台' }
    ]
  },
  {
    key: 'goods',
    label: '商品管理',
    children: [
      { key: 'goods:list', label: '商品列表' },
      { key: 'goods:add', label: '添加商品' },
      { key: 'goods:edit', label: '编辑商品' },
      { key: 'goods:delete', label: '删除商品' },
      { key: 'goods:category', label: '分类管理' },
      { key: 'goods:spec', label: '规格管理' },
      { key: 'goods:coupon', label: '优惠券管理' }
    ]
  },
  {
    key: 'users',
    label: '用户管理',
    children: [
      { key: 'users:list', label: '用户列表' },
      { key: 'users:edit', label: '编辑用户' },
      { key: 'users:delete', label: '删除用户' },
      { key: 'users:level', label: '会员等级' }
    ]
  },
  {
    key: 'orders',
    label: '订单管理',
    children: [
      { key: 'orders:list', label: '订单列表' },
      { key: 'orders:ship', label: '订单发货' },
      { key: 'orders:cancel', label: '取消订单' },
      { key: 'orders:comment', label: '评论管理' }
    ]
  },
  {
    key: 'admin',
    label: '管理员管理',
    children: [
      { key: 'admin:list', label: '管理员列表' },
      { key: 'admin:add', label: '添加管理员' },
      { key: 'admin:edit', label: '编辑管理员' },
      { key: 'admin:delete', label: '删除管理员' },
      { key: 'admin:role', label: '角色管理' },
      { key: 'admin:permission', label: '权限管理' }
    ]
  },
  {
    key: 'settings',
    label: '系统设置',
    children: [
      { key: 'settings:base', label: '基础设置' }
    ]
  }
]

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  { title: '角色名称', key: 'name', width: 150 },
  { title: '角色标识', key: 'code', width: 150 },
  { title: '排序', key: 'sort', width: 80 },
  { title: '管理员数', key: 'adminCount', width: 100 },
  { title: '描述', key: 'description', ellipsis: { tooltip: true } },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status ? 'success' : 'default' }, { default: () => row.status ? '启用' : '禁用' })
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(NSpace, {}, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
          h(NButton, { size: 'small', type: 'info', onClick: () => handlePermission(row) }, { default: () => '权限' }),
          row.code !== 'super_admin' ? h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该角色吗？'
          }) : null
        ].filter(Boolean)
      })
    }
  }
]

const tableData = ref([])

const fetchRoles = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('roles').select('*').order('sort', { ascending: true })
    if (error) throw error
    tableData.value = data.map(item => ({ ...item, adminCount: 0, permissions: item.permissions || [] }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取角色失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchRoles())

const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  itemCount: 3
})

const showPermissionModal = ref(false)
const currentRole = ref(null)
const checkedKeys = ref([])

const handleAdd = () => {
  modalTitle.value = '添加角色'
  Object.assign(formData, { id: null, name: '', code: '', sort: 0, description: '', permissions: [], status: true })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑角色'
  Object.assign(formData, row)
  showModal.value = true
}

const handlePermission = (row) => {
  currentRole.value = row
  checkedKeys.value = row.permissions || []
  showPermissionModal.value = true
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('roles').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchRoles()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    const payload = { name: formData.name, code: formData.code, sort: formData.sort, description: formData.description, status: formData.status }
    if (formData.id) {
      const { error } = await supabase.from('roles').update(payload).eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase.from('roles').insert(payload)
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchRoles()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleSavePermission = () => {
  if (currentRole.value) {
    currentRole.value.permissions = checkedKeys.value
    message.success('权限保存成功')
  }
  showPermissionModal.value = false
}
</script>

<template>
  <div class="role-list">
    <n-card title="角色管理">
      <!-- 操作栏 -->
      <div class="action-bar">
        <n-button type="primary" @click="handleAdd">添加角色</n-button>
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
        <n-form-item label="角色名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入角色名称" />
        </n-form-item>
        <n-form-item label="角色标识" path="code">
          <n-input v-model:value="formData.code" placeholder="请输入角色标识（英文）" :disabled="!!formData.id" />
        </n-form-item>
        <n-form-item label="排序" path="sort">
          <n-input-number v-model:value="formData.sort" :min="0" style="width: 100%" />
        </n-form-item>
        <n-form-item label="描述" path="description">
          <n-input v-model:value="formData.description" type="textarea" placeholder="请输入角色描述" />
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

    <!-- 权限配置弹窗 -->
    <n-modal v-model:show="showPermissionModal" preset="card" title="配置权限" style="width: 500px">
      <template v-if="currentRole">
        <div style="margin-bottom: 12px;">
          当前角色：<n-tag type="info">{{ currentRole.name }}</n-tag>
        </div>
        <div style="max-height: 400px; overflow: auto; border: 1px solid #eee; padding: 12px; border-radius: 4px;">
          <n-tree
            :data="permissionTree"
            checkable
            cascade
            v-model:checked-keys="checkedKeys"
            selectable
            block-line
          />
        </div>
      </template>
      <template #footer>
        <n-space justify="end">
          <n-button @click="showPermissionModal = false">取消</n-button>
          <n-button type="primary" @click="handleSavePermission">保存</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.role-list {
  height: 100%;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
