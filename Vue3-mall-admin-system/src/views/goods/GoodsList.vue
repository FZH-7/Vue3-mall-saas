<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NInput,
  NSelect,
  NImage,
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

const searchForm = reactive({
  keyword: '',
  status: null
})

const statusOptions = [
  { label: '全部', value: null },
  { label: '上架中', value: 1 },
  { label: '已下架', value: 0 }
]

const showModal = ref(false)
const modalTitle = ref('添加商品')
const formRef = ref(null)

const formData = reactive({
  id: null,
  name: '',
  price: 0,
  stock: 0,
  category_id: null,
  status: 1
})

// 分类选项
const categoryOptions = ref([])

// 获取分类列表
const fetchCategories = async () => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name')
      .eq('status', true)
      .order('sort', { ascending: true })
    if (error) throw error
    categoryOptions.value = data.map(item => ({ label: item.name, value: item.id }))
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  {
    title: '商品图片',
    key: 'image',
    width: 100,
    render(row) {
      return h(NImage, { src: row.image, width: 60, height: 60, objectFit: 'cover' })
    }
  },
  { title: '商品名称', key: 'name', ellipsis: { tooltip: true } },
  { title: '分类', key: 'category', width: 100 },
  { title: '价格', key: 'price', width: 100, render: (row) => `¥${row.price}` },
  { title: '库存', key: 'stock', width: 80 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status === 1 ? 'success' : 'default' }, { default: () => row.status === 1 ? '上架中' : '已下架' })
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
          h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该商品吗？'
          })
        ]
      })
    }
  }
]

const tableData = ref([])

// 获取商品列表
const fetchGoods = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('goods')
      .select('*, categories(name)')
      .order('id', { ascending: false })

    if (error) throw error

    tableData.value = data.map(item => ({
      ...item,
      image: item.cover,
      category: item.categories?.name || '-',
      status: item.status ? 1 : 0
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取商品列表失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchGoods()
  fetchCategories()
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
    let query = supabase.from('goods').select('*, categories(name)')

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
      image: item.cover,
      category: item.categories?.name || '-',
      status: item.status ? 1 : 0
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  modalTitle.value = '添加商品'
  Object.assign(formData, { id: null, name: '', price: 0, stock: 0, category_id: null, status: 1 })
  showModal.value = true
}

const handleEdit = (row) => {
  modalTitle.value = '编辑商品'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    price: row.price,
    stock: row.stock,
    category_id: row.category_id,
    status: row.status
  })
  showModal.value = true
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('goods').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchGoods()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleSubmit = async () => {
  try {
    if (formData.id) {
      const { error } = await supabase
        .from('goods')
        .update({
          name: formData.name,
          price: formData.price,
          stock: formData.stock,
          category_id: formData.category_id,
          status: formData.status
        })
        .eq('id', formData.id)
      if (error) throw error
      message.success('编辑成功')
    } else {
      const { error } = await supabase
        .from('goods')
        .insert({
          name: formData.name,
          price: formData.price,
          stock: formData.stock,
          category_id: formData.category_id,
          cover: 'https://picsum.photos/400/400',
          status: formData.status
        })
      if (error) throw error
      message.success('添加成功')
    }
    showModal.value = false
    fetchGoods()
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}
</script>

<template>
  <div class="goods-list">
    <n-card title="商品管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.keyword" placeholder="请输入商品名称" clearable style="width: 200px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="商品状态" style="width: 120px" />
          <n-button type="primary" @click="handleSearch">搜索</n-button>
          <n-button @click="searchForm.keyword = ''; searchForm.status = null">重置</n-button>
        </n-space>
        <n-button type="primary" @click="handleAdd">添加商品</n-button>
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
        <n-form-item label="商品名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入商品名称" />
        </n-form-item>
        <n-form-item label="分类" path="category_id">
          <n-select v-model:value="formData.category_id" :options="categoryOptions" placeholder="请选择分类" clearable />
        </n-form-item>
        <n-form-item label="价格" path="price">
          <n-input-number v-model:value="formData.price" :min="0" :precision="2" style="width: 100%" />
        </n-form-item>
        <n-form-item label="库存" path="stock">
          <n-input-number v-model:value="formData.stock" :min="0" style="width: 100%" />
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
.goods-list {
  height: 100%;
}

.search-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
