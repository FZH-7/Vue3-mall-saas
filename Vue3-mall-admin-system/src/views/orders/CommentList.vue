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
  NRate,
  NPopconfirm,
  NModal,
  NAvatar,
  NImage,
  NImageGroup,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const searchForm = reactive({
  keyword: '',
  status: null,
  rating: null
})

const statusOptions = [
  { label: '全部', value: null },
  { label: '待审核', value: 0 },
  { label: '已通过', value: 1 },
  { label: '已拒绝', value: 2 }
]

const ratingOptions = [
  { label: '全部', value: null },
  { label: '好评(4-5星)', value: 'good' },
  { label: '中评(3星)', value: 'medium' },
  { label: '差评(1-2星)', value: 'bad' }
]

const showDetailModal = ref(false)
const currentComment = ref(null)

const columns = [
  { title: 'ID', key: 'id', width: 80 },
  {
    title: '用户',
    key: 'user',
    width: 150,
    render(row) {
      return h('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
        h(NAvatar, { src: row.avatar, round: true, size: 32 }),
        h('span', {}, row.username)
      ])
    }
  },
  { title: '商品', key: 'goodsName', width: 180, ellipsis: { tooltip: true } },
  {
    title: '评分',
    key: 'rating',
    width: 140,
    render(row) {
      return h(NRate, { value: row.rating, readonly: true, size: 'small' })
    }
  },
  { title: '评价内容', key: 'content', ellipsis: { tooltip: true } },
  {
    title: '图片',
    key: 'images',
    width: 100,
    render(row) {
      if (row.images && row.images.length > 0) {
        return h(NTag, { type: 'info', size: 'small' }, { default: () => `${row.images.length}张图片` })
      }
      return h('span', { style: 'color: #999;' }, '无图片')
    }
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      const statusMap = {
        0: { text: '待审核', type: 'warning' },
        1: { text: '已通过', type: 'success' },
        2: { text: '已拒绝', type: 'error' }
      }
      const s = statusMap[row.status]
      return h(NTag, { type: s.type }, { default: () => s.text })
    }
  },
  { title: '评价时间', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 220,
    render(row) {
      const buttons = [
        h(NButton, { size: 'small', type: 'primary', onClick: () => handleDetail(row) }, { default: () => '详情' })
      ]
      if (row.status === 0) {
        buttons.push(h(NButton, { size: 'small', type: 'success', onClick: () => handleApprove(row) }, { default: () => '通过' }))
        buttons.push(h(NButton, { size: 'small', type: 'warning', onClick: () => handleReject(row) }, { default: () => '拒绝' }))
      }
      buttons.push(
        h(NPopconfirm, { onPositiveClick: () => handleDelete(row) }, {
          trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
          default: () => '确定删除该评价吗？'
        })
      )
      return h(NSpace, {}, { default: () => buttons })
    }
  }
]

const tableData = ref([])

const fetchComments = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('comments')
      .select('*, users(nickname, avatar), goods(name)')
      .order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      username: item.users?.nickname || '用户',
      avatar: item.users?.avatar || 'https://picsum.photos/100',
      goodsName: item.goods?.name || '商品',
      images: item.images || [],
      createTime: new Date(item.created_at).toLocaleString()
    }))
    pagination.itemCount = data.length
  } catch (error) {
    message.error('获取评论失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchComments())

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
    let query = supabase.from('comments').select('*, users(nickname, avatar), goods(name)')
    if (searchForm.status !== null) {
      query = query.eq('status', searchForm.status)
    }
    const { data, error } = await query.order('id', { ascending: false })
    if (error) throw error
    tableData.value = data.map(item => ({
      ...item,
      username: item.users?.nickname || '用户',
      avatar: item.users?.avatar || 'https://picsum.photos/100',
      goodsName: item.goods?.name || '商品',
      images: item.images || [],
      createTime: new Date(item.created_at).toLocaleString()
    }))
  } catch (error) {
    message.error('搜索失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleDetail = (row) => {
  currentComment.value = row
  showDetailModal.value = true
}

const handleApprove = async (row) => {
  try {
    const { error } = await supabase.from('comments').update({ status: 1 }).eq('id', row.id)
    if (error) throw error
    row.status = 1
    message.success('审核通过')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleReject = async (row) => {
  try {
    const { error } = await supabase.from('comments').update({ status: 2 }).eq('id', row.id)
    if (error) throw error
    row.status = 2
    message.success('已拒绝')
  } catch (error) {
    message.error('操作失败: ' + error.message)
  }
}

const handleDelete = async (row) => {
  try {
    const { error } = await supabase.from('comments').delete().eq('id', row.id)
    if (error) throw error
    message.success('删除成功')
    fetchComments()
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const getStatusText = (status) => {
  const map = { 0: '待审核', 1: '已通过', 2: '已拒绝' }
  return map[status]
}
</script>

<template>
  <div class="comment-list">
    <n-card title="评论管理">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <n-space>
          <n-input v-model:value="searchForm.keyword" placeholder="用户名/商品名" clearable style="width: 180px" />
          <n-select v-model:value="searchForm.status" :options="statusOptions" placeholder="状态" style="width: 120px" />
          <n-select v-model:value="searchForm.rating" :options="ratingOptions" placeholder="评分" style="width: 140px" />
          <n-button type="primary" @click="handleSearch">搜索</n-button>
          <n-button @click="searchForm.keyword = ''; searchForm.status = null; searchForm.rating = null">重置</n-button>
        </n-space>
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

    <!-- 评价详情弹窗 -->
    <n-modal v-model:show="showDetailModal" preset="card" title="评价详情" style="width: 600px">
      <template v-if="currentComment">
        <div class="comment-detail">
          <div class="user-info">
            <n-avatar :src="currentComment.avatar" round :size="48" />
            <div class="user-meta">
              <div class="username">{{ currentComment.username }}</div>
              <div class="time">{{ currentComment.createTime }}</div>
            </div>
            <n-tag :type="currentComment.status === 1 ? 'success' : currentComment.status === 0 ? 'warning' : 'error'">
              {{ getStatusText(currentComment.status) }}
            </n-tag>
          </div>

          <div class="goods-info">
            <span class="label">商品：</span>{{ currentComment.goodsName }}
          </div>

          <div class="rating-info">
            <span class="label">评分：</span>
            <n-rate :value="currentComment.rating" readonly />
          </div>

          <div class="content-info">
            <div class="label">评价内容：</div>
            <div class="content">{{ currentComment.content }}</div>
          </div>

          <div v-if="currentComment.images && currentComment.images.length > 0" class="images-info">
            <div class="label">评价图片：</div>
            <n-image-group>
              <n-space>
                <n-image
                  v-for="(img, i) in currentComment.images"
                  :key="i"
                  :src="img"
                  width="100"
                  height="100"
                  object-fit="cover"
                />
              </n-space>
            </n-image-group>
          </div>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.comment-list {
  height: 100%;
}

.search-bar {
  margin-bottom: 16px;
}

.comment-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-meta {
  flex: 1;
}

.username {
  font-weight: 500;
  font-size: 16px;
}

.time {
  font-size: 12px;
  color: #999;
}

.goods-info,
.rating-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  color: #666;
  font-weight: 500;
}

.content-info .content {
  margin-top: 8px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
  line-height: 1.6;
}

.images-info {
  margin-top: 8px;
}

.images-info .label {
  margin-bottom: 8px;
}
</style>
