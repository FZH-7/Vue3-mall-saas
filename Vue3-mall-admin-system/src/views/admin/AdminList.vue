/**
 * 管理员管理页面
 *
 * 这是一个典型的 CRUD（增删改查）页面，包含：
 * - 列表展示（表格）
 * - 搜索筛选
 * - 新增/编辑（弹窗表单）
 * - 删除（确认弹窗）
 * - 状态切换
 *
 * 学习要点：
 * 1. 如何使用 Naive UI 的 DataTable 组件
 * 2. 如何使用 Supabase 进行 CRUD 操作
 * 3. 如何使用 Modal 弹窗和 Form 表单
 * 4. 如何使用 h() 函数渲染自定义列
 */

<script setup>
// ==================== 导入依赖 ====================

// Vue 3 核心 API
import { ref, reactive, h, onMounted } from 'vue'
// ref: 创建响应式基本类型
// reactive: 创建响应式对象
// h: 渲染函数，用于在 JS 中创建 VNode（虚拟 DOM）
// onMounted: 生命周期钩子，组件挂载后执行

// Naive UI 组件
import {
  NCard,        // 卡片容器
  NDataTable,   // 数据表格
  NButton,      // 按钮
  NSpace,       // 间距容器
  NInput,       // 输入框
  NSelect,      // 下拉选择
  NAvatar,      // 头像
  NTag,         // 标签
  NPopconfirm,  // 确认弹窗
  NModal,       // 模态框/弹窗
  NForm,        // 表单
  NFormItem,    // 表单项
  NSwitch,      // 开关
  useMessage,   // 消息提示 Hook
  NSpin         // 加载动画
} from 'naive-ui'

// Supabase 数据库客户端
import { supabase } from '@/lib/supabase'

// ==================== 响应式状态定义 ====================

// 消息提示实例，用于显示成功/错误提示
const message = useMessage()

// 加载状态，控制表格的 loading 动画
const loading = ref(false)

// 搜索表单数据（响应式对象）
const searchForm = reactive({
  keyword: '',    // 关键词搜索
  status: null,   // 状态筛选
  role: null      // 角色筛选
})

// 状态下拉选项
const statusOptions = [
  { label: '全部', value: null },
  { label: '正常', value: 1 },
  { label: '禁用', value: 0 }
]

// 角色下拉选项
const roleOptions = [
  { label: '全部', value: null },
  { label: '超级管理员', value: 1 },
  { label: '运营管理员', value: 2 },
  { label: '客服', value: 3 }
]

// 弹窗显示状态
const showModal = ref(false)

// 弹窗标题（新增/编辑）
const modalTitle = ref('添加管理员')

// 表单引用，用于表单验证
const formRef = ref(null)

// 表单数据（响应式对象）
// 新增和编辑共用同一个表单，通过 id 是否为 null 区分
const formData = reactive({
  id: null,       // 为 null 表示新增，有值表示编辑
  username: '',
  password: '',   // 仅新增时需要
  nickname: '',
  phone: '',
  email: '',
  role: 2,        // 默认角色
  status: true    // 默认启用
})

// ==================== 表格列配置 ====================
/**
 * columns: 表格列定义数组
 * 每个列对象包含：
 * - title: 列标题
 * - key: 对应数据的字段名
 * - width: 列宽度
 * - render: 自定义渲染函数（可选）
 *
 * render 函数使用 h() 渲染函数创建虚拟 DOM
 * h(组件或标签, 属性对象, 子元素)
 */
const columns = [
  // 基础列：直接显示字段值
  { title: 'ID', key: 'id', width: 80 },

  // 自定义渲染列：使用 render 函数
  {
    title: '管理员',
    key: 'admin',
    width: 200,
    // render 函数接收当前行数据 row
    render(row) {
      // h() 渲染函数：h(标签/组件, 属性, 子元素)
      return h('div', { style: 'display: flex; align-items: center; gap: 12px;' }, [
        // 渲染头像组件
        h(NAvatar, { src: row.avatar, round: true, size: 40 }),
        // 渲染用户信息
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

// 表格数据（响应式数组）
const tableData = ref([])

// ==================== 数据获取函数 ====================
/**
 * 获取管理员列表
 *
 * async/await: 异步函数语法，让异步代码看起来像同步代码
 * try-catch-finally: 错误处理结构
 */
const fetchAdmins = async () => {
  loading.value = true  // 开始加载
  try {
    // Supabase 查询
    // from('admins'): 指定表名
    // select('*, roles(name)'): 查询所有字段，并关联 roles 表获取角色名
    // order('id', { ascending: false }): 按 id 降序排列
    const { data, error } = await supabase
      .from('admins')
      .select('*, roles(name)')
      .order('id', { ascending: false })

    // 如果有错误，抛出异常
    if (error) throw error

    // 数据转换：将数据库返回的数据转换为表格需要的格式
    tableData.value = data.map(item => ({
      ...item,  // 展开运算符：复制 item 的所有属性
      role: item.role_id,
      roleName: item.roles?.name || '-',  // 可选链：如果 roles 为 null，不会报错
      lastLogin: item.last_login ? new Date(item.last_login).toLocaleString() : '-'
    }))

    pagination.itemCount = data.length
  } catch (error) {
    // 捕获错误并显示提示
    message.error('获取管理员失败: ' + error.message)
  } finally {
    // 无论成功失败，都关闭加载状态
    loading.value = false
  }
}

// 组件挂载后执行：获取初始数据
onMounted(() => fetchAdmins())

// 分页配置
const pagination = reactive({
  page: 1,           // 当前页
  pageSize: 10,      // 每页条数
  showSizePicker: true,  // 显示每页条数选择器
  pageSizes: [10, 20, 50],
  itemCount: 5       // 总条数
})

// ==================== 搜索功能 ====================
/**
 * 条件搜索
 * 动态构建查询条件
 */
const handleSearch = async () => {
  loading.value = true
  try {
    // 创建基础查询
    let query = supabase.from('admins').select('*, roles(name)')

    // 动态添加条件
    // or(): 多字段模糊搜索（用户名或昵称包含关键词）
    // ilike: 不区分大小写的 LIKE 查询
    if (searchForm.keyword) {
      query = query.or(`username.ilike.%${searchForm.keyword}%,nickname.ilike.%${searchForm.keyword}%`)
    }
    // eq(): 精确匹配
    if (searchForm.status !== null) {
      query = query.eq('status', searchForm.status === 1)
    }
    if (searchForm.role !== null) {
      query = query.eq('role_id', searchForm.role)
    }

    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      role: item.role_id,
      roleName: item.roles?.name || '-',
      lastLogin: item.last_login ? new Date(item.last_login).toLocaleString() : '-'
    }))
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// ==================== 新增/编辑操作 ====================

/**
 * 打开新增弹窗
 * 重置表单数据为默认值
 */
const handleAdd = () => {
  modalTitle.value = '添加管理员'
  // Object.assign: 将右边对象的属性复制到左边对象
  Object.assign(formData, {
    id: null,  // id 为 null 表示新增模式
    username: '',
    password: '',
    nickname: '',
    phone: '',
    email: '',
    role: 2,
    status: true
  })
  showModal.value = true
}

/**
 * 打开编辑弹窗
 * 将当前行数据填充到表单
 */
const handleEdit = (row) => {
  modalTitle.value = '编辑管理员'
  // 展开 row 的所有属性到 formData
  Object.assign(formData, { ...row, status: row.status })
  showModal.value = true
}

// ==================== 状态切换 ====================
/**
 * 切换管理员启用/禁用状态
 */
const handleToggleStatus = async (row) => {
  // 超级管理员不能被禁用
  if (row.role === 1) {
    message.warning('无法禁用超级管理员')
    return
  }
  try {
    // update(): 更新数据
    // eq(): WHERE 条件
    const { error } = await supabase
      .from('admins')
      .update({ status: !row.status })  // 取反：true -> false, false -> true
      .eq('id', row.id)

    if (error) throw error

    // 直接修改本地数据，无需重新请求（优化性能）
    row.status = !row.status
    message.success(row.status ? '已启用' : '已禁用')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

// ==================== 删除操作 ====================
/**
 * 删除管理员
 */
const handleDelete = async (row) => {
  try {
    // delete(): 删除数据
    const { error } = await supabase
      .from('admins')
      .delete()
      .eq('id', row.id)

    if (error) throw error
    message.success('删除成功')

    // 重新获取列表数据
    fetchAdmins()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

// ==================== 表单提交 ====================
/**
 * 提交表单（新增或编辑）
 * 根据 formData.id 是否存在判断是新增还是编辑
 */
const handleSubmit = async () => {
  try {
    // 构造要提交的数据（不包含 id 和 password）
    const payload = {
      username: formData.username,
      nickname: formData.nickname,
      phone: formData.phone,
      email: formData.email,
      role_id: formData.role,
      status: formData.status
    }

    if (formData.id) {
      // ========== 编辑模式 ==========
      const { error } = await supabase
        .from('admins')
        .update(payload)
        .eq('id', formData.id)

      if (error) throw error
      message.success('编辑成功')
    } else {
      // ========== 新增模式 ==========
      // 新增时必须填写密码
      if (!formData.password) {
        message.error('请输入密码')
        return
      }

      // insert(): 插入数据
      const { error } = await supabase
        .from('admins')
        .insert({
          ...payload,
          password: formData.password,
          avatar: 'https://picsum.photos/100'  // 默认头像
        })

      if (error) throw error
      message.success('添加成功')
    }

    // 关闭弹窗并刷新列表
    showModal.value = false
    fetchAdmins()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}
</script>

<!-- ==================== 模板部分 ==================== -->
<!--
  Vue 模板语法要点：
  1. v-model:value - 双向绑定，输入框的值与变量同步
  2. :属性名 - 动态绑定，将 JS 变量传递给组件属性
  3. @事件名 - 事件监听，如 @click="函数名"
  4. v-if / v-show - 条件渲染
  5. v-for - 列表渲染
-->
<template>
  <div class="admin-list">
    <!-- n-card: 卡片容器，title 属性设置标题 -->
    <n-card title="管理员管理">

      <!-- ========== 搜索栏 ========== -->
      <div class="search-bar">
        <!-- n-space: 间距容器，自动为子元素添加间距 -->
        <n-space>
          <!--
            v-model:value: 双向绑定
            - 用户输入时，自动更新 searchForm.keyword
            - searchForm.keyword 变化时，自动更新输入框显示
            clearable: 显示清除按钮
          -->
          <n-input v-model:value="searchForm.keyword" placeholder="用户名/昵称" clearable style="width: 160px" />

          <!--
            :options: 动态绑定选项数组
            冒号 : 是 v-bind 的简写，表示这是一个 JS 表达式
          -->
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="状态" style="width: 100px" />
          <n-select v-model:value="searchForm.role" :options="roleOptions" placeholder="角色" style="width: 130px" />

          <!-- @click: 点击事件，@ 是 v-on 的简写 -->
          <n-button type="primary" @click="handleSearch">搜索</n-button>

          <!-- 内联重置：直接在模板中写 JS 表达式 -->
          <n-button @click="searchForm.keyword = ''; searchForm.status = null; searchForm.role = null">重置</n-button>
        </n-space>
        <n-button type="primary" @click="handleAdd">添加管理员</n-button>
      </div>

      <!-- ========== 数据表格 ========== -->
      <!-- n-spin: 加载动画包装器，:show 控制是否显示加载状态 -->
      <n-spin :show="loading">
        <!--
          n-data-table: 数据表格组件
          :columns - 列配置（在 script 中定义）
          :data - 表格数据
          :pagination - 分页配置
          striped - 斑马纹（隔行变色）
        -->
        <n-data-table
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          striped
        />
      </n-spin>
    </n-card>

    <!-- ========== 添加/编辑弹窗 ========== -->
    <!--
      n-modal: 模态框/弹窗
      v-model:show: 双向绑定显示状态
      preset="dialog": 预设样式（对话框样式）
    -->
    <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" style="width: 500px">
      <!--
        n-form: 表单容器
        :model - 表单数据对象
        label-placement - 标签位置（left/top）
        label-width - 标签宽度
      -->
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="80px">
        <!-- n-form-item: 表单项，label 是标签文字，path 用于验证 -->
        <n-form-item label="用户名" path="username">
          <!-- :disabled="!!formData.id" - 编辑模式下禁用（!! 转换为布尔值） -->
          <n-input v-model:value="formData.username" placeholder="请输入用户名" :disabled="!!formData.id" />
        </n-form-item>

        <!-- v-if: 条件渲染，只有新增模式才显示密码输入框 -->
        <n-form-item v-if="!formData.id" label="密码" path="password">
          <n-input v-model:value="formData.password" type="password" show-password-on="click" placeholder="请输入密码" />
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
          <!-- .slice(1): 数组方法，去掉第一个元素（"全部"选项） -->
          <n-select v-model:value="formData.role" :options="roleOptions.slice(1)" />
        </n-form-item>
        <n-form-item label="状态" path="status">
          <!-- n-switch: 开关组件 -->
          <n-switch v-model:value="formData.status" />
        </n-form-item>
      </n-form>

      <!-- #action: 具名插槽，用于自定义弹窗底部按钮 -->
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
