<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  NForm,
  NFormItem,
  NInput,
  NButton,
  NIcon,
  useMessage
} from 'naive-ui'
import { PersonOutline, LockClosedOutline, ShieldCheckmarkOutline } from '@vicons/ionicons5'
import { supabase } from '@/lib/supabase'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const formRef = ref(null)
const loading = ref(false)
const captchaCode = ref('')

// 生成随机验证码
const generateCaptcha = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  captchaCode.value = code
}

// 页面加载时生成验证码
onMounted(() => {
  generateCaptcha()
})

const formData = reactive({
  username: 'admin',
  password: '123456',
  captcha: ''
})

const rules = {
  username: {
    required: true,
    message: '请输入用户名',
    trigger: 'blur'
  },
  password: {
    required: true,
    message: '请输入密码',
    trigger: 'blur'
  },
  captcha: {
    required: true,
    message: '请输入验证码',
    trigger: 'blur'
  }
}

const handleLogin = async () => {
  try {
    await formRef.value?.validate()

    // 验证码校验（不区分大小写）
    if (formData.captcha.toLowerCase() !== captchaCode.value.toLowerCase()) {
      message.error('验证码错误')
      generateCaptcha()
      formData.captcha = ''
      return
    }

    loading.value = true

    // 从数据库验证用户
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', formData.username)
      .eq('password', formData.password)
      .single()

    if (error || !data) {
      loading.value = false
      message.error('用户名或密码错误')
      generateCaptcha()
      formData.captcha = ''
      return
    }

    if (!data.status) {
      loading.value = false
      message.error('该账号已被禁用')
      return
    }

    // 保存用户信息到 localStorage
    localStorage.setItem('adminUser', JSON.stringify({
      id: data.id,
      username: data.username,
      nickname: data.nickname,
      avatar: data.avatar,
      role_id: data.role_id
    }))

    // 更新最后登录时间
    await supabase.from('admins').update({ last_login: new Date().toISOString() }).eq('id', data.id)

    loading.value = false
    message.success('登录成功')
    // 跳转到原来想访问的页面，或默认跳转到首页
    const redirect = route.query.redirect || '/dashboard'
    router.push(redirect)
  } catch (error) {
    loading.value = false
    message.error('登录失败: ' + error.message)
  }
}

</script>

<template>
  <div class="login-container">
    <!-- 顶部标题 -->
    <div class="login-header">
      <img src="@/assets/logo.svg" alt="logo" class="header-logo" />
      <h1 class="header-title">Mall Admin 开箱即用</h1>
      <p class="header-subtitle">前后端框架，简化你的开发时间</p>
    </div>

    <!-- 登录卡片 -->
    <div class="login-content">
      <div class="login-left">
        <div class="login-banner">
          <h2 class="banner-title">Multi Tenant</h2>
          <p class="banner-subtitle">Saas manager system</p>
          <div class="banner-image">
            <div class="banner-cards">
              <div class="card card-1"></div>
              <div class="card card-2"></div>
              <div class="card card-3"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="login-right">
        <div class="login-form-wrapper">
          <h3 class="form-title">登录账号</h3>

          <n-form ref="formRef" :model="formData" :rules="rules" size="large">
            <n-form-item path="username">
              <n-input
                v-model:value="formData.username"
                placeholder="请输入用户名"
              >
                <template #prefix>
                  <n-icon :component="PersonOutline" />
                </template>
              </n-input>
            </n-form-item>

            <n-form-item path="password">
              <n-input
                v-model:value="formData.password"
                type="password"
                show-password-on="click"
                placeholder="请输入密码"
              >
                <template #prefix>
                  <n-icon :component="LockClosedOutline" />
                </template>
              </n-input>
            </n-form-item>

            <n-form-item path="captcha">
              <div class="captcha-row">
                <n-input
                  v-model:value="formData.captcha"
                  placeholder="请输入图形验证码"
                  style="flex: 1"
                >
                  <template #prefix>
                    <n-icon :component="ShieldCheckmarkOutline" />
                  </template>
                </n-input>
                <div class="captcha-image" @click="generateCaptcha" title="点击刷新验证码">
                  <span class="captcha-text">{{ captchaCode }}</span>
                </div>
              </div>
            </n-form-item>

            <n-form-item>
              <n-button
                type="primary"
                block
                :loading="loading"
                @click="handleLogin"
              >
                登录
              </n-button>
            </n-form-item>
          </n-form>

        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f4fc 0%, #f5f7f9 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.header-logo {
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
}

.header-title {
  font-size: 24px;
  color: #1890ff;
  margin: 0 0 8px 0;
}

.header-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.login-content {
  display: flex;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  max-width: 900px;
  width: 100%;
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #66a6ff 100%);
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 480px;
}

.login-banner {
  color: #fff;
  text-align: center;
}

.banner-title {
  font-size: 32px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.banner-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0 0 32px 0;
}

.banner-image {
  position: relative;
  height: 200px;
}

.banner-cards {
  position: relative;
  width: 100%;
  height: 100%;
}

.card {
  position: absolute;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.card-1 {
  width: 120px;
  height: 80px;
  left: 20%;
  top: 20%;
  transform: rotate(-10deg);
}

.card-2 {
  width: 140px;
  height: 100px;
  left: 40%;
  top: 30%;
  transform: rotate(5deg);
}

.card-3 {
  width: 100px;
  height: 70px;
  left: 60%;
  top: 50%;
  transform: rotate(-5deg);
}

.login-right {
  flex: 1;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-form-wrapper {
  width: 100%;
  max-width: 360px;
}

.form-title {
  font-size: 20px;
  font-weight: 500;
  color: #333;
  margin: 0 0 24px 0;
}

.captcha-row {
  display: flex;
  gap: 12px;
  width: 100%;
}

.captcha-image {
  width: 120px;
  height: 40px;
  background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.captcha-text {
  font-size: 20px;
  font-weight: bold;
  color: #fff;
  letter-spacing: 4px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  font-style: italic;
}
</style>
