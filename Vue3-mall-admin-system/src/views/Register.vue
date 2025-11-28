<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  NForm,
  NFormItem,
  NInput,
  NButton,
  NIcon,
  NDivider,
  useMessage
} from 'naive-ui'
import {
  PersonOutline,
  LockClosedOutline,
  MailOutline,
  PhonePortraitOutline,
  ShieldCheckmarkOutline
} from '@vicons/ionicons5'

const router = useRouter()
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
  username: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  captcha: ''
})

const rules = {
  username: {
    required: true,
    message: '请输入用户名',
    trigger: 'blur'
  },
  email: {
    required: true,
    message: '请输入邮箱',
    trigger: 'blur'
  },
  phone: {
    required: true,
    message: '请输入手机号',
    trigger: 'blur'
  },
  password: {
    required: true,
    message: '请输入密码',
    trigger: 'blur'
  },
  confirmPassword: [
    {
      required: true,
      message: '请确认密码',
      trigger: 'blur'
    },
    {
      validator: (rule, value) => {
        return value === formData.password
      },
      message: '两次输入的密码不一致',
      trigger: 'blur'
    }
  ],
  captcha: {
    required: true,
    message: '请输入验证码',
    trigger: 'blur'
  }
}

const handleRegister = async () => {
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

    // 模拟注册
    setTimeout(() => {
      loading.value = false
      message.success('注册成功，请登录')
      router.push('/login')
    }, 1000)
  } catch (error) {
    console.log('验证失败', error)
  }
}

const goLogin = () => {
  router.push('/login')
}
</script>

<template>
  <div class="register-container">

    <!-- 注册卡片 -->
    <div class="register-content">
      <div class="register-left">
        <div class="register-banner">
          <h2 class="banner-title">Join Us</h2>
          <p class="banner-subtitle">Create your account</p>
          <div class="banner-image">
            <div class="banner-cards">
              <div class="card card-1"></div>
              <div class="card card-2"></div>
              <div class="card card-3"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="register-right">
        <div class="register-form-wrapper">
          <h3 class="form-title">注册账号</h3>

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

            <n-form-item path="email">
              <n-input
                v-model:value="formData.email"
                placeholder="请输入邮箱"
              >
                <template #prefix>
                  <n-icon :component="MailOutline" />
                </template>
              </n-input>
            </n-form-item>

            <n-form-item path="phone">
              <n-input
                v-model:value="formData.phone"
                placeholder="请输入手机号"
              >
                <template #prefix>
                  <n-icon :component="PhonePortraitOutline" />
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

            <n-form-item path="confirmPassword">
              <n-input
                v-model:value="formData.confirmPassword"
                type="password"
                show-password-on="click"
                placeholder="请确认密码"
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
                @click="handleRegister"
              >
                注册
              </n-button>
            </n-form-item>
          </n-form>

          <n-divider>或</n-divider>

          <n-button block @click="goLogin">返回登录</n-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f4fc 0%, #f5f7f9 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 12px;
}

.register-header {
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

.register-content {
  display: flex;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  max-width: 840px;
  width: 100%;
}

.register-left {
  flex: 1;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  padding: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 480px;
}

.register-banner {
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

.register-right {
  flex: 1;
  padding: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.register-form-wrapper {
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
  background: linear-gradient(45deg, #11998e, #38ef7d, #45b7d1, #96ceb4);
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
