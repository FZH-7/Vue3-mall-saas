<script setup>
import { ref, reactive, onMounted } from 'vue'
import {
  NCard,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSwitch,
  NButton,
  NSpace,
  NUpload,
  NImage,
  NDivider,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)
const formRef = ref(null)

const formData = reactive({
  siteName: '',
  siteUrl: '',
  logo: '',
  favicon: '',
  copyright: '',
  icp: '',
  contactEmail: '',
  contactPhone: '',
  address: '',
  seoTitle: '',
  seoKeywords: '',
  seoDescription: '',
  enableRegister: true,
  enableComment: true,
  enableShare: true
})

const SETTING_PREFIX = 'base:'

const fetchSettings = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('system_settings')
      .select('*')
      .like('key', `${SETTING_PREFIX}%`)
    if (error) throw error
    data.forEach(item => {
      const key = item.key.replace(SETTING_PREFIX, '')
      if (formData.hasOwnProperty(key)) {
        formData[key] = item.value
      }
    })
  } catch (error) {
    message.error('获取设置失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchSettings())

const handleSubmit = async () => {
  loading.value = true
  try {
    for (const [key, value] of Object.entries(formData)) {
      const settingKey = `${SETTING_PREFIX}${key}`
      await supabase.from('system_settings').upsert(
        { key: settingKey, value: value, description: `基础设置 - ${key}` },
        { onConflict: 'key' }
      )
    }
    message.success('保存成功')
  } catch (error) {
    message.error('保存失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  message.info('已重置')
}
</script>

<template>
  <div class="base-setting">
    <n-card title="基础设置">
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="120px" style="max-width: 600px;">
        <n-divider title-placement="left">网站信息</n-divider>

        <n-form-item label="网站名称" path="siteName">
          <n-input v-model:value="formData.siteName" placeholder="请输入网站名称" />
        </n-form-item>

        <n-form-item label="网站地址" path="siteUrl">
          <n-input v-model:value="formData.siteUrl" placeholder="请输入网站地址" />
        </n-form-item>

        <n-form-item label="网站Logo" path="logo">
          <n-space vertical>
            <n-image :src="formData.logo" width="120" />
            <n-upload action="#" :show-file-list="false">
              <n-button size="small">上传Logo</n-button>
            </n-upload>
          </n-space>
        </n-form-item>

        <n-form-item label="版权信息" path="copyright">
          <n-input v-model:value="formData.copyright" placeholder="请输入版权信息" />
        </n-form-item>

        <n-form-item label="ICP备案号" path="icp">
          <n-input v-model:value="formData.icp" placeholder="请输入ICP备案号" />
        </n-form-item>

        <n-divider title-placement="left">联系方式</n-divider>

        <n-form-item label="联系邮箱" path="contactEmail">
          <n-input v-model:value="formData.contactEmail" placeholder="请输入联系邮箱" />
        </n-form-item>

        <n-form-item label="联系电话" path="contactPhone">
          <n-input v-model:value="formData.contactPhone" placeholder="请输入联系电话" />
        </n-form-item>

        <n-form-item label="公司地址" path="address">
          <n-input v-model:value="formData.address" placeholder="请输入公司地址" />
        </n-form-item>

        <n-divider title-placement="left">SEO设置</n-divider>

        <n-form-item label="SEO标题" path="seoTitle">
          <n-input v-model:value="formData.seoTitle" placeholder="请输入SEO标题" />
        </n-form-item>

        <n-form-item label="SEO关键词" path="seoKeywords">
          <n-input v-model:value="formData.seoKeywords" placeholder="多个关键词用逗号分隔" />
        </n-form-item>

        <n-form-item label="SEO描述" path="seoDescription">
          <n-input v-model:value="formData.seoDescription" type="textarea" placeholder="请输入SEO描述" />
        </n-form-item>

        <n-divider title-placement="left">功能开关</n-divider>

        <n-form-item label="开放注册" path="enableRegister">
          <n-switch v-model:value="formData.enableRegister" />
        </n-form-item>

        <n-form-item label="开放评论" path="enableComment">
          <n-switch v-model:value="formData.enableComment" />
        </n-form-item>

        <n-form-item label="开放分享" path="enableShare">
          <n-switch v-model:value="formData.enableShare" />
        </n-form-item>

        <n-form-item>
          <n-space>
            <n-button type="primary" @click="handleSubmit">保存设置</n-button>
            <n-button @click="handleReset">重置</n-button>
          </n-space>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<style scoped>
.base-setting {
  height: 100%;
}
</style>
