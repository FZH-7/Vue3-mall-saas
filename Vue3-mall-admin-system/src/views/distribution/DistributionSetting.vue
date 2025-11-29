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
  NSelect,
  NDivider,
  NAlert,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)
const formRef = ref(null)

const formData = reactive({
  // 基础设置
  enableDistribution: true,
  distributionLevel: 2,
  autoApprove: false,

  // 佣金设置
  level1Rate: 10,
  level2Rate: 5,
  level3Rate: 2,
  minWithdraw: 100,
  withdrawFee: 0,

  // 条件设置
  requireOrder: true,
  minOrderAmount: 0,
  minOrderCount: 1,

  // 结算设置
  settlementType: 'confirm',
  settlementDays: 7,
  autoSettlement: true
})

const levelOptions = [
  { label: '一级分销', value: 1 },
  { label: '二级分销', value: 2 },
  { label: '三级分销', value: 3 }
]

const settlementTypeOptions = [
  { label: '订单确认收货后', value: 'confirm' },
  { label: '订单完成后', value: 'complete' },
  { label: '订单支付后', value: 'paid' }
]

const SETTING_PREFIX = 'distribution:'

const fetchSettings = async () => {
  loading.value = true
  try {
    // 使用 key 前缀过滤分销设置
    const { data, error } = await supabase
      .from('system_settings')
      .select('*')
      .like('key', `${SETTING_PREFIX}%`)
    if (error) throw error
    data.forEach(item => {
      const key = item.key.replace(SETTING_PREFIX, '')
      if (formData.hasOwnProperty(key)) {
        const val = item.value
        // value 是 jsonb 类型，直接使用
        if (typeof val === 'boolean') formData[key] = val
        else if (typeof val === 'number') formData[key] = val
        else if (typeof val === 'string') formData[key] = val
        else formData[key] = val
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
      // value 是 jsonb 类型，直接存储原始值
      await supabase.from('system_settings').upsert(
        { key: settingKey, value: value, description: `分销设置 - ${key}` },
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
  <div class="distribution-setting">
    <n-card title="分销设置">
      <n-alert type="info" style="margin-bottom: 24px;">
        分销功能可以帮助您快速拓展销售渠道，让用户成为您的推广员，通过分享商品获得佣金。
      </n-alert>

      <n-form ref="formRef" :model="formData" label-placement="left" label-width="120px" style="max-width: 600px;">
        <n-divider title-placement="left">基础设置</n-divider>

        <n-form-item label="开启分销" path="enableDistribution">
          <n-switch v-model:value="formData.enableDistribution" />
          <span style="margin-left: 12px; color: #999; font-size: 12px;">关闭后分销功能将不可用</span>
        </n-form-item>

        <n-form-item label="分销层级" path="distributionLevel">
          <n-select v-model:value="formData.distributionLevel" :options="levelOptions" style="width: 200px" />
        </n-form-item>

        <n-form-item label="自动审核" path="autoApprove">
          <n-switch v-model:value="formData.autoApprove" />
          <span style="margin-left: 12px; color: #999; font-size: 12px;">开启后申请分销员自动通过</span>
        </n-form-item>

        <n-divider title-placement="left">佣金设置</n-divider>

        <n-form-item label="一级佣金比例" path="level1Rate">
          <n-input-number v-model:value="formData.level1Rate" :min="0" :max="100" style="width: 200px">
            <template #suffix>%</template>
          </n-input-number>
        </n-form-item>

        <n-form-item v-if="formData.distributionLevel >= 2" label="二级佣金比例" path="level2Rate">
          <n-input-number v-model:value="formData.level2Rate" :min="0" :max="100" style="width: 200px">
            <template #suffix>%</template>
          </n-input-number>
        </n-form-item>

        <n-form-item v-if="formData.distributionLevel >= 3" label="三级佣金比例" path="level3Rate">
          <n-input-number v-model:value="formData.level3Rate" :min="0" :max="100" style="width: 200px">
            <template #suffix>%</template>
          </n-input-number>
        </n-form-item>

        <n-form-item label="最低提现金额" path="minWithdraw">
          <n-input-number v-model:value="formData.minWithdraw" :min="0" :precision="2" style="width: 200px">
            <template #prefix>¥</template>
          </n-input-number>
        </n-form-item>

        <n-form-item label="提现手续费" path="withdrawFee">
          <n-input-number v-model:value="formData.withdrawFee" :min="0" :max="100" style="width: 200px">
            <template #suffix>%</template>
          </n-input-number>
        </n-form-item>

        <n-divider title-placement="left">成为分销员条件</n-divider>

        <n-form-item label="需要下单" path="requireOrder">
          <n-switch v-model:value="formData.requireOrder" />
          <span style="margin-left: 12px; color: #999; font-size: 12px;">开启后需要完成订单才能成为分销员</span>
        </n-form-item>

        <n-form-item v-if="formData.requireOrder" label="最低消费金额" path="minOrderAmount">
          <n-input-number v-model:value="formData.minOrderAmount" :min="0" :precision="2" style="width: 200px">
            <template #prefix>¥</template>
          </n-input-number>
        </n-form-item>

        <n-form-item v-if="formData.requireOrder" label="最少订单数" path="minOrderCount">
          <n-input-number v-model:value="formData.minOrderCount" :min="1" style="width: 200px">
            <template #suffix>单</template>
          </n-input-number>
        </n-form-item>

        <n-divider title-placement="left">结算设置</n-divider>

        <n-form-item label="结算时机" path="settlementType">
          <n-select v-model:value="formData.settlementType" :options="settlementTypeOptions" style="width: 200px" />
        </n-form-item>

        <n-form-item label="结算延迟" path="settlementDays">
          <n-input-number v-model:value="formData.settlementDays" :min="0" style="width: 200px">
            <template #suffix>天</template>
          </n-input-number>
          <span style="margin-left: 12px; color: #999; font-size: 12px;">0表示立即结算</span>
        </n-form-item>

        <n-form-item label="自动结算" path="autoSettlement">
          <n-switch v-model:value="formData.autoSettlement" />
          <span style="margin-left: 12px; color: #999; font-size: 12px;">开启后佣金自动结算到可提现余额</span>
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
.distribution-setting {
  height: 100%;
}
</style>
