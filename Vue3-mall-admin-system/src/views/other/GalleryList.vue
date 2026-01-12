<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  NCard,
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
  NSpin,
  NEmpty,
  NTooltip,
  NPagination,
  NSelect,
  useMessage,
  useDialog
} from 'naive-ui'
import {
  CloudUploadOutline,
  FolderOutline,
  TrashOutline,
  CopyOutline,
  RefreshOutline,
  MoveOutline
} from '@vicons/ionicons5'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)
const uploading = ref(false)

const searchKeyword = ref('')
const showUploadModal = ref(false)
const selectedImages = ref([])
const currentFolder = ref('all')
const uploadFolder = ref('other')

// 文件夹配置
// 文件夹配置
const folderOptions = ref([
  { key: '', name: '未分类' },
  { key: 'goods', name: '商品图片' },
  { key: 'banners', name: '轮播图' },
  { key: 'brands', name: '品牌图片' },
  { key: 'avatar', name: '头像' },
  { key: 'other', name: '其他' }
])

const images = ref([])

// 动态计算文件夹数量
const folders = computed(() => {
  const counts = { all: images.value.length }
  folderOptions.value.forEach(f => {
    counts[f.key] = images.value.filter(img => img.folder === f.key).length
  })
  return [
    { key: 'all', name: '全部图片', count: counts.all },
    ...folderOptions.value.map(f => ({ ...f, count: counts[f.key] || 0 }))
  ]
})

// 过滤后的图片
const filteredImages = computed(() => {
  let result = images.value
  if (currentFolder.value !== 'all') {
    result = result.filter(img => img.folder === currentFolder.value)
  }
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(img => img.name?.toLowerCase().includes(keyword))
  }
  return result
})

// 分页
const currentPage = ref(1)
const pageSize = ref(12)
const paginatedImages = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredImages.value.slice(start, start + pageSize.value)
})

// 全选状态
const isAllSelected = computed(() => {
  return paginatedImages.value.length > 0 &&
    paginatedImages.value.every(img => selectedImages.value.includes(img.id))
})

// 格式化文件大小
const formatSize = (bytes) => {
  if (!bytes || bytes === '-') return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

const fetchGallery = async () => {
  loading.value = true
  try {
    const allImages = []
    
    // 遍历所有定义的文件夹
    const foldersToCheck = folderOptions.value.map(f => f.key)
    
    for (const folder of foldersToCheck) {
      const { data, error } = await supabase.storage
        .from('images')
        .list(folder, {
          limit: 100,
          offset: 0,
          sortBy: { column: 'created_at', order: 'desc' },
        })

      if (error) {
        console.error(`Error loading folder ${folder}:`, error)
        continue
      }

      if (data) {
        // 处理每个文件夹的图片
        const folderImages = data.map(file => {
          // 忽略 .emptyFolderPlaceholder 等系统文件
          if (file.name.startsWith('.')) return null
          
          // 如果 folder 是空字符串，路径不需要前面的 slash
          const path = folder ? `${folder}/${file.name}` : file.name

          const { data: { publicUrl } } = supabase.storage
            .from('images')
            .getPublicUrl(path)

          return {
            id: file.id || path, // 使用路径作为唯一标识如果 id 不存在
            name: file.name,
            url: publicUrl,
            size: file.metadata?.size || 0,
            folder: folder || '',
            createTime: file.created_at ? new Date(file.created_at).toLocaleDateString() : '未知时间',
            // 保存原始路径用于后续操作
            path: path
          }
        }).filter(Boolean)
        
        allImages.push(...folderImages)
      }
    }

    images.value = allImages
    
  } catch (error) {
    message.error('获取图片失败: ' + error.message)
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchGallery())

const handleFolderChange = (key) => {
  currentFolder.value = key
  currentPage.value = 1
  selectedImages.value = []
}

const handleSelectImage = (id) => {
  const index = selectedImages.value.indexOf(id)
  if (index > -1) {
    selectedImages.value.splice(index, 1)
  } else {
    selectedImages.value.push(id)
  }
}

const handleSelectAll = () => {
  if (isAllSelected.value) {
    // 取消选中当前页
    paginatedImages.value.forEach(img => {
      const idx = selectedImages.value.indexOf(img.id)
      if (idx > -1) selectedImages.value.splice(idx, 1)
    })
  } else {
    // 选中当前页
    paginatedImages.value.forEach(img => {
      if (!selectedImages.value.includes(img.id)) {
        selectedImages.value.push(img.id)
      }
    })
  }
}

const handleDeleteSelected = async () => {
  try {
    const toDelete = images.value.filter(img => selectedImages.value.includes(img.id))
    const paths = toDelete.map(img => img.path || (img.folder ? `${img.folder}/${img.name}` : img.name))
    
    if (paths.length === 0) return

    const { error } = await supabase.storage.from('images').remove(paths)
    
    if (error) throw error
    
    images.value = images.value.filter(img => !selectedImages.value.includes(img.id))
    selectedImages.value = []
    message.success('删除成功')
  } catch (error) {
    message.error('删除失败: ' + error.message)
  }
}

const handleCopyUrl = async (url) => {
  try {
    await navigator.clipboard.writeText(url)
    message.success('链接已复制')
  } catch {
    message.error('复制失败')
  }
}

// 移动图片到其他文件夹
const showMoveModal = ref(false)
const moveTargetFolder = ref('goods')

const handleMoveSelected = async () => {
  const count = selectedImages.value.length
  const targetName = folderOptions.value.find(f => f.key === moveTargetFolder.value)?.name
  
  try {
    const toMove = images.value.filter(img => selectedImages.value.includes(img.id))
    
    for (const img of toMove) {
      if (img.folder === moveTargetFolder.value) continue
      
      const oldPath = img.path || (img.folder ? `${img.folder}/${img.name}` : img.name)
      const newPath = moveTargetFolder.value ? `${moveTargetFolder.value}/${img.name}` : img.name
      
      const { error } = await supabase.storage
        .from('images')
        .move(oldPath, newPath)
        
      if (error) throw error
    }

    // 重新获取列表以更新状态
    await fetchGallery()

    selectedImages.value = []
    showMoveModal.value = false
    message.success(`已移动 ${count} 张图片到「${targetName}」`)
  } catch (error) {
    message.error('移动失败: ' + error.message)
  }
}

// 自定义上传处理
const customUpload = async ({ file, onFinish, onError }) => {
  uploading.value = true
  try {
    // 保持文件名，或生成唯一文件名以避免冲突
    // 这里我们保留原文件名，如果需要避免冲突可以加时间戳前缀
    const fileName = file.name
    // 检查是否存在同名文件？Storage 如果 upsert=false 会报错，这里默认 upsert=false 看效果
    // 或者我们主动加个时间戳
    const uniqueFileName = `${Date.now()}_${fileName}`
    // 如果 uploadFolder 为空（未分类），则直接放根目录
    const filePath = uploadFolder.value ? `${uploadFolder.value}/${uniqueFileName}` : uniqueFileName

    // 上传到 Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('images')
      .upload(filePath, file.file, {
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) throw uploadError

    // 不需要写入数据库了
    
    onFinish()
  } catch (error) {
    message.error('上传失败: ' + error.message)
    onError()
  } finally {
    uploading.value = false
  }
}

const handleUploadFinish = () => {
  message.success('上传成功')
  fetchGallery()
}

// const handleCloseUploadModal = () => {
//   showUploadModal.value = false
//   fetchGallery()
// }
</script>

<template>
  <div class="gallery-list">
    <n-card title="图库管理">
      <template #header-extra>
        <n-button quaternary circle @click="fetchGallery" :loading="loading">
          <template #icon><n-icon :component="RefreshOutline" /></template>
        </n-button>
      </template>

      <n-spin :show="loading">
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
                <n-checkbox
                  :checked="isAllSelected"
                  @update:checked="handleSelectAll"
                  :disabled="paginatedImages.length === 0"
                >
                  全选
                </n-checkbox>
                <n-input
                  v-model:value="searchKeyword"
                  placeholder="搜索图片名称"
                  clearable
                  style="width: 180px"
                >
                  <template #prefix>🔍</template>
                </n-input>
              </n-space>
              <n-space>
                <n-button type="primary" @click="showUploadModal = true">
                  <template #icon><n-icon :component="CloudUploadOutline" /></template>
                  上传图片
                </n-button>
                <n-button
                  v-if="selectedImages.length > 0"
                  type="info"
                  @click="showMoveModal = true"
                >
                  <template #icon><n-icon :component="MoveOutline" /></template>
                  移动 ({{ selectedImages.length }})
                </n-button>
                <n-popconfirm v-if="selectedImages.length > 0" @positive-click="handleDeleteSelected">
                  <template #trigger>
                    <n-button type="error">
                      <template #icon><n-icon :component="TrashOutline" /></template>
                      删除 ({{ selectedImages.length }})
                    </n-button>
                  </template>
                  确定删除选中的 {{ selectedImages.length }} 张图片吗？
                </n-popconfirm>
              </n-space>
            </div>

            <!-- 图片网格 -->
            <div v-if="paginatedImages.length > 0" class="image-grid">
              <n-image-group>
                <div
                  v-for="img in paginatedImages"
                  :key="img.id"
                  :class="['image-item', { selected: selectedImages.includes(img.id) }]"
                >
                  <div class="image-checkbox">
                    <n-checkbox
                      :checked="selectedImages.includes(img.id)"
                      @update:checked="handleSelectImage(img.id)"
                    />
                  </div>
                  <n-image :src="img.url" width="150" height="150" object-fit="cover" lazy />
                  <div class="image-info">
                    <n-tooltip trigger="hover">
                      <template #trigger>
                        <div class="image-name">{{ img.name }}</div>
                      </template>
                      {{ img.name }}
                    </n-tooltip>
                    <div class="image-meta">
                      <span>{{ formatSize(img.size) }}</span>
                      <n-button
                        text
                        size="tiny"
                        @click.stop="handleCopyUrl(img.url)"
                        class="copy-btn"
                      >
                        <n-icon :component="CopyOutline" size="14" />
                      </n-button>
                    </div>
                  </div>
                </div>
              </n-image-group>
            </div>

            <!-- 空状态 -->
            <n-empty v-else description="暂无图片" style="padding: 60px 0;">
              <template #extra>
                <n-button type="primary" @click="showUploadModal = true">上传图片</n-button>
              </template>
            </n-empty>

            <!-- 分页 -->
            <div v-if="filteredImages.length > pageSize" class="pagination-wrapper">
              <n-pagination
                v-model:page="currentPage"
                :page-size="pageSize"
                :item-count="filteredImages.length"
                show-quick-jumper
              />
            </div>
          </div>
        </div>
      </n-spin>
    </n-card>

    <!-- 上传弹窗 -->
    <n-modal
      v-model:show="showUploadModal"
      preset="card"
      title="上传图片"
      style="width: 520px"
      @after-leave="fetchGallery"
    >
      <n-space vertical size="large">
        <div class="upload-folder-select">
          <span class="label">上传到：</span>
          <n-select
            v-model:value="uploadFolder"
            :options="folderOptions.map(f => ({ label: f.name, value: f.key }))"
            style="width: 150px"
          />
        </div>

        <n-upload
          multiple
          directory-dnd
          :custom-request="customUpload"
          :max="10"
          accept="image/*"
          @finish="handleUploadFinish"
        >
          <n-upload-dragger>
            <div style="padding: 40px 0;">
              <n-icon :component="CloudUploadOutline" size="48" color="#999" />
              <n-text style="display: block; margin-top: 12px; font-size: 16px;">
                点击或拖拽文件到此区域上传
              </n-text>
              <n-text depth="3" style="display: block; margin-top: 8px;">
                支持 jpg、png、gif、webp 格式，单个文件不超过 5MB
              </n-text>
            </div>
          </n-upload-dragger>
        </n-upload>
      </n-space>
    </n-modal>

    <!-- 移动文件夹弹窗 -->
    <n-modal
      v-model:show="showMoveModal"
      preset="dialog"
      title="移动到文件夹"
      positive-text="确定"
      negative-text="取消"
      @positive-click="handleMoveSelected"
    >
      <n-space vertical size="large" style="padding: 16px 0;">
        <div>选中 {{ selectedImages.length }} 张图片，移动到：</div>
        <n-select
          v-model:value="moveTargetFolder"
          :options="folderOptions.map(f => ({ label: f.name, value: f.key }))"
          style="width: 100%"
        />
      </n-space>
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
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 4px;
}

.folder-item:hover {
  background: #f5f5f5;
}

.folder-item.active {
  background: linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%);
  color: #1890ff;
  font-weight: 500;
}

.folder-name {
  flex: 1;
}

.folder-count {
  background: #f0f0f0;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  color: #666;
}

.folder-item.active .folder-count {
  background: #1890ff;
  color: #fff;
}

.image-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  flex: 1;
}

.image-item {
  position: relative;
  border: 2px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.image-item:hover {
  border-color: #1890ff;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
  transform: translateY(-2px);
}

.image-item.selected {
  border-color: #1890ff;
  background: #e6f7ff;
}

.image-checkbox {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 4px;
  padding: 2px;
}

.image-info {
  padding: 8px 10px;
  background: #fafafa;
}

.image-name {
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 130px;
  color: #333;
}

.image-meta {
  font-size: 11px;
  color: #999;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}

.copy-btn {
  opacity: 0.6;
  transition: opacity 0.2s;
}

.copy-btn:hover {
  opacity: 1;
  color: #1890ff;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 20px 0;
  margin-top: auto;
  border-top: 1px solid #f0f0f0;
}

.upload-folder-select {
  display: flex;
  align-items: center;
  gap: 12px;
}

.upload-folder-select .label {
  color: #666;
  font-size: 14px;
}
</style>
