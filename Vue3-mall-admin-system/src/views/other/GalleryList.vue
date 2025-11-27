<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NGrid,
  NGridItem,
  NButton,
  NSpace,
  NInput,
  NImage,
  NImageGroup,
  NModal,
  NUpload,
  NUploadDragger,
  NIcon,
  NText,
  NPopconfirm,
  NCheckbox,
  NTabs,
  NTabPane,
  NSpin,
  useMessage
} from 'naive-ui'
import { CloudUploadOutline, FolderOutline, ImageOutline, TrashOutline } from '@vicons/ionicons5'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

const searchKeyword = ref('')
const showUploadModal = ref(false)
const selectedImages = ref([])
const currentFolder = ref('all')

const folders = ref([
  { key: 'all', name: '全部图片', count: 25 },
  { key: 'goods', name: '商品图片', count: 15 },
  { key: 'banner', name: '轮播图', count: 5 },
  { key: 'avatar', name: '头像', count: 3 },
  { key: 'other', name: '其他', count: 2 }
])

const images = ref([])
const filteredImages = ref([])

const fetchGallery = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('gallery').select('*').order('id', { ascending: false })
    if (error) throw error
    images.value = data.map(item => ({
      id: item.id,
      url: item.url,
      name: item.name,
      size: item.size || '-',
      folder: item.folder || 'other',
      createTime: new Date(item.created_at).toLocaleDateString()
    }))
    filteredImages.value = [...images.value]
  } catch (error) {
    message.error('获取图片失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchGallery())

const handleFolderChange = (key) => {
  currentFolder.value = key
  if (key === 'all') {
    filteredImages.value = images.value
  } else {
    filteredImages.value = images.value.filter(img => img.folder === key)
  }
}

const handleSearch = () => {
  if (searchKeyword.value) {
    filteredImages.value = images.value.filter(img => img.name.includes(searchKeyword.value))
  } else {
    handleFolderChange(currentFolder.value)
  }
}

const handleSelectImage = (id) => {
  const index = selectedImages.value.indexOf(id)
  if (index > -1) {
    selectedImages.value.splice(index, 1)
  } else {
    selectedImages.value.push(id)
  }
}

const handleDeleteSelected = async () => {
  try {
    const { error } = await supabase.from('gallery').delete().in('id', selectedImages.value)
    if (error) throw error
    images.value = images.value.filter(img => !selectedImages.value.includes(img.id))
    filteredImages.value = filteredImages.value.filter(img => !selectedImages.value.includes(img.id))
    selectedImages.value = []
    message.success('删除成功')
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleUpload = () => {
  showUploadModal.value = true
}

const handleUploadFinish = () => {
  message.success('上传成功')
  showUploadModal.value = false
}
</script>

<template>
  <div class="gallery-list">
    <n-card title="图库管理">
      <div class="gallery-container">
        <!-- 左侧文件夹 -->
        <div class="folder-sidebar">
          <div
            v-for="folder in folders"
            :key="folder.key"
            :class="['folder-item', { active: currentFolder === folder.key }]"
            @click="handleFolderChange(folder.key)"
          >
            <n-icon :component="FolderOutline" size="18" />
            <span class="folder-name">{{ folder.name }}</span>
            <span class="folder-count">{{ folder.count }}</span>
          </div>
        </div>

        <!-- 右侧图片列表 -->
        <div class="image-content">
          <!-- 工具栏 -->
          <div class="toolbar">
            <n-space>
              <n-input v-model:value="searchKeyword" placeholder="搜索图片" clearable style="width: 200px" @keyup.enter="handleSearch" />
              <n-button @click="handleSearch">搜索</n-button>
            </n-space>
            <n-space>
              <n-button type="primary" @click="handleUpload">
                <template #icon><n-icon :component="CloudUploadOutline" /></template>
                上传图片
              </n-button>
              <n-popconfirm v-if="selectedImages.length > 0" @positive-click="handleDeleteSelected">
                <template #trigger>
                  <n-button type="error">
                    <template #icon><n-icon :component="TrashOutline" /></template>
                    删除选中 ({{ selectedImages.length }})
                  </n-button>
                </template>
                确定删除选中的图片吗？
              </n-popconfirm>
            </n-space>
          </div>

          <!-- 图片网格 -->
          <div class="image-grid">
            <n-image-group>
              <div
                v-for="img in filteredImages"
                :key="img.id"
                :class="['image-item', { selected: selectedImages.includes(img.id) }]"
              >
                <div class="image-checkbox">
                  <n-checkbox
                    :checked="selectedImages.includes(img.id)"
                    @update:checked="handleSelectImage(img.id)"
                  />
                </div>
                <n-image :src="img.url" width="150" height="150" object-fit="cover" />
                <div class="image-info">
                  <div class="image-name">{{ img.name }}</div>
                  <div class="image-meta">{{ img.size }}</div>
                </div>
              </div>
            </n-image-group>
          </div>
        </div>
      </div>
    </n-card>

    <!-- 上传弹窗 -->
    <n-modal v-model:show="showUploadModal" preset="card" title="上传图片" style="width: 500px">
      <n-upload
        multiple
        directory-dnd
        action="#"
        :max="10"
        @finish="handleUploadFinish"
      >
        <n-upload-dragger>
          <div style="padding: 40px 0;">
            <n-icon :component="CloudUploadOutline" size="48" color="#999" />
            <n-text style="display: block; margin-top: 12px; font-size: 16px;">
              点击或拖拽文件到此区域上传
            </n-text>
            <n-text depth="3" style="display: block; margin-top: 8px;">
              支持 jpg、png、gif 格式，单个文件不超过 5MB
            </n-text>
          </div>
        </n-upload-dragger>
      </n-upload>
    </n-modal>
  </div>
</template>

<style scoped>
.gallery-list {
  height: 100%;
}

.gallery-container {
  display: flex;
  gap: 24px;
  min-height: 500px;
}

.folder-sidebar {
  width: 200px;
  flex-shrink: 0;
  border-right: 1px solid #eee;
  padding-right: 16px;
}

.folder-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.folder-item:hover {
  background: #f5f5f5;
}

.folder-item.active {
  background: #e6f7ff;
  color: #1890ff;
}

.folder-name {
  flex: 1;
}

.folder-count {
  color: #999;
  font-size: 12px;
}

.image-content {
  flex: 1;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.image-item {
  position: relative;
  border: 2px solid transparent;
  border-radius: 4px;
  overflow: hidden;
  transition: all 0.2s;
}

.image-item:hover {
  border-color: #1890ff;
}

.image-item.selected {
  border-color: #1890ff;
}

.image-checkbox {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 10;
}

.image-info {
  padding: 8px;
  background: #fafafa;
}

.image-name {
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 150px;
}

.image-meta {
  font-size: 11px;
  color: #999;
}
</style>
