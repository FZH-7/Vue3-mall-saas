<script setup>
import { ref, reactive, onMounted } from 'vue'
import {
  NCard,
  NForm,
  NFormItem,
  NInput,
  NButton,
  NSpace,
  NAvatar,
  NUpload,
  NDivider,
  NDescriptions,
  NDescriptionsItem,
  NGrid,
  NGridItem,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'
import { useUserStore } from '@/stores/user'

defineOptions({
  name: 'UserProfilePage'
})

const message = useMessage()
const userStore = useUserStore()
const pageLoading = ref(false)    // 页面初始加载
const saveLoading = ref(false)    // 保存基本信息
const avatarLoading = ref(false)  // 上传头像
const passwordLoading = ref(false) // 修改密码
const editing = ref(false)

// 角色映射
const roleMap = { 1: '超级管理员', 2: '运营管理员', 3: '客服' }

// 管理员信息
const adminInfo = reactive({
  id: null,
  username: '',
  nickname: '',
  avatar: '',
  email: '',
  phone: '',
  role: '',
  createTime: '-',
  lastLoginTime: '-'
})

// 编辑表单
const formData = reactive({
  nickname: '',
  email: '',
  phone: ''
})

// 密码修改
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const fetchAdminInfo = async () => {
  pageLoading.value = true
  try {
    // 从 Pinia Store 获取当前用户 ID
    if (!userStore.user) {
      message.error('请先登录')
      return
    }
    const user = userStore.user

    // 从数据库获取完整信息
    const { data, error } = await supabase.from('admins').select('*, roles(name)').eq('id', user.id).single()
    if (error) throw error

    Object.assign(adminInfo, {
      id: data.id,
      username: data.username,
      nickname: data.nickname || data.username,
      avatar: data.avatar || 'https://07akioni.oss-cn-beijing.aliyuncs.com/07akioni.jpeg',
      email: data.email || '',
      phone: data.phone || '',
      role: data.roles?.name || roleMap[data.role_id] || '-',
      createTime: data.created_at ? new Date(data.created_at).toLocaleString() : '-',
      lastLoginTime: data.last_login ? new Date(data.last_login).toLocaleString() : '-'
    })

    Object.assign(formData, {
      nickname: adminInfo.nickname,
      email: adminInfo.email,
      phone: adminInfo.phone
    })
  } catch (error) {
    message.error('获取信息失败: ' + error.message)
  } finally {
    pageLoading.value = false
  }
}

onMounted(() => fetchAdminInfo())

const handleEdit = () => {
  editing.value = true
}

const handleCancel = () => {
  editing.value = false
  Object.assign(formData, {
    nickname: adminInfo.nickname,
    email: adminInfo.email,
    phone: adminInfo.phone
  })
}

const handleSave = async () => {
  saveLoading.value = true
  try {
    // 更新数据库
    const { error } = await supabase.from('admins').update({
      nickname: formData.nickname,
      email: formData.email,
      phone: formData.phone
    }).eq('id', adminInfo.id)

    if (error) throw error

    // 更新本地状态
    Object.assign(adminInfo, {
      nickname: formData.nickname,
      email: formData.email,
      phone: formData.phone
    })

    // 更新 Pinia Store
    userStore.updateUser({ nickname: formData.nickname })

    editing.value = false
    message.success('保存成功')
  } catch (error) {
    message.error('保存失败: ' + error.message)
  } finally {
    saveLoading.value = false
  }
}

// 上传头像
const handleAvatarUpload = async ({ file }) => {
  const uploadFile = file.file
  if (!uploadFile) return

  // 验证文件类型
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!validTypes.includes(uploadFile.type)) {
    message.error('请上传图片文件（jpg/png/gif/webp）')
    return
  }

  // 验证文件大小（最大 2MB）
  if (uploadFile.size > 2 * 1024 * 1024) {
    message.error('图片大小不能超过 2MB')
    return
  }

  avatarLoading.value = true
  try {
    // 生成唯一文件名（使用固定格式以便覆盖）
    const fileExt = uploadFile.name.split('.').pop()
    const fileName = `avatar_${adminInfo.id}.${fileExt}`

    // 上传到 Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, uploadFile, { upsert: true })

    if (uploadError) throw uploadError

    // 获取公开 URL (添加时间戳防止浏览器缓存)
    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    const avatarUrl = `${urlData.publicUrl}?t=${Date.now()}`

    // 更新数据库
    const { error: updateError } = await supabase
      .from('admins')
      .update({ avatar: avatarUrl })
      .eq('id', adminInfo.id)

    if (updateError) throw updateError

    // 更新本地状态
    adminInfo.avatar = avatarUrl
    userStore.updateUser({ avatar: avatarUrl })

    message.success('头像更新成功')
  } catch (error) {
    message.error('头像上传失败: ' + error.message)
  } finally {
    avatarLoading.value = false
  }
}

const handleChangePassword = async () => {
  if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
    message.warning('请填写完整密码信息')
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    message.error('两次输入的密码不一致')
    return
  }
  if (passwordForm.newPassword.length < 6) {
    message.error('密码长度不能少于6位')
    return
  }

  passwordLoading.value = true
  try {
    // 验证旧密码
    const { data: checkData, error: checkError } = await supabase
      .from('admins')
      .select('id')
      .eq('id', adminInfo.id)
      .eq('password', passwordForm.oldPassword)
      .single()

    if (checkError || !checkData) {
      message.error('当前密码错误')
      passwordLoading.value = false
      return
    }

    // 更新密码
    const { error } = await supabase.from('admins').update({
      password: passwordForm.newPassword
    }).eq('id', adminInfo.id)

    if (error) throw error

    message.success('密码修改成功')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (error) {
    message.error('密码修改失败: ' + error.message)
  } finally {
    passwordLoading.value = false
  }
}
</script>

<template>
  <div class="profile-page">
    <n-grid :x-gap="16" :y-gap="16" :cols="24">
      <!-- 左侧个人信息卡片 -->
      <n-grid-item :span="8">
        <n-card title="个人信息">
          <n-spin :show="pageLoading || avatarLoading">
          <div class="profile-card">
            <div class="avatar-section">
              <n-avatar :src="adminInfo.avatar" :size="100" round />
              <n-upload
                :custom-request="handleAvatarUpload"
                :show-file-list="false"
                accept="image/*"
                style="margin-top: 12px"
              >
                <n-button size="small" :loading="avatarLoading">更换头像</n-button>
              </n-upload>
            </div>
            <div class="info-section">
              <h3>{{ adminInfo.nickname }}</h3>
              <p class="role-tag">{{ adminInfo.role }}</p>
            </div>
          </div>

          <n-divider />

          <n-descriptions :column="1" label-placement="left">
            <n-descriptions-item label="用户名">{{ adminInfo.username }}</n-descriptions-item>
            <n-descriptions-item label="邮箱">{{ adminInfo.email }}</n-descriptions-item>
            <n-descriptions-item label="手机">{{ adminInfo.phone }}</n-descriptions-item>
            <n-descriptions-item label="创建时间">{{ adminInfo.createTime }}</n-descriptions-item>
            <n-descriptions-item label="最后登录">{{ adminInfo.lastLoginTime }}</n-descriptions-item>
          </n-descriptions>
          </n-spin>
        </n-card>

      </n-grid-item>

      <!-- 右侧编辑区域 -->
      <n-grid-item :span="16">
        <!-- 基本信息编辑 -->
        <n-card title="基本信息">
          <template #header-extra>
            <n-button v-if="!editing" type="primary" size="small" @click="handleEdit">编辑</n-button>
          </template>

          <n-spin :show="pageLoading || saveLoading">
            <n-form label-placement="left" label-width="80px" style="max-width: 500px">
              <n-form-item label="昵称">
                <n-input v-model:value="formData.nickname" :disabled="!editing" placeholder="请输入昵称" />
              </n-form-item>
              <n-form-item label="邮箱">
                <n-input v-model:value="formData.email" :disabled="!editing" placeholder="请输入邮箱" />
              </n-form-item>
              <n-form-item label="手机号">
                <n-input v-model:value="formData.phone" :disabled="!editing" placeholder="请输入手机号" />
              </n-form-item>
              <n-form-item v-if="editing">
                <n-space>
                  <n-button type="primary" :loading="saveLoading" @click="handleSave">保存</n-button>
                  <n-button @click="handleCancel">取消</n-button>
                </n-space>
              </n-form-item>
            </n-form>
          </n-spin>
        </n-card>

        <!-- 修改密码 -->
        <n-card title="修改密码" style="margin-top: 16px">
          <n-spin :show="passwordLoading">
          <n-form label-placement="left" label-width="100px" style="max-width: 500px">
            <n-form-item label="当前密码">
              <n-input v-model:value="passwordForm.oldPassword" type="password" show-password-on="click" placeholder="请输入当前密码" />
            </n-form-item>
            <n-form-item label="新密码">
              <n-input v-model:value="passwordForm.newPassword" type="password" show-password-on="click" placeholder="请输入新密码（至少6位）" />
            </n-form-item>
            <n-form-item label="确认新密码">
              <n-input v-model:value="passwordForm.confirmPassword" type="password" show-password-on="click" placeholder="请再次输入新密码" />
            </n-form-item>
            <n-form-item>
              <n-button type="primary" :loading="passwordLoading" @click="handleChangePassword">修改密码</n-button>
            </n-form-item>
          </n-form>
          </n-spin>
        </n-card>
      </n-grid-item>
    </n-grid>
  </div>
</template>

<style scoped>
.profile-page {
  height: 100%;
}

.profile-card {
  text-align: center;
  padding: 20px 0;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.info-section {
  margin-top: 16px;
}

.info-section h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
}

.role-tag {
  display: inline-block;
  padding: 4px 12px;
  background: #e6f7ff;
  color: #1890ff;
  border-radius: 4px;
  font-size: 12px;
  margin: 0;
}
</style>
