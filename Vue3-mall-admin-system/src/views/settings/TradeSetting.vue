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
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)
const formRef = ref(null)

const formData = reactive({
  // 订单设置
  orderAutoCancel: 30,
  orderAutoReceive: 15,
  orderAutoComment: 7,
  orderAutoComplete: 7,

  // 支付设置
  enableWechatPay: true,
  enableAlipay: true,
  enableBalance: true,
  minPayAmount: 0.01,

  // 退款设置
  enableRefund: true,
  refundDeadline: 7,
  autoRefund: false,
  refundReason: '质量问题\n尺寸不合适\n与描述不符\n其他原因',

  // 发票设置
  enableInvoice: true,
  invoiceType: 'electronic',
  invoiceTaxRate: 6
})

const invoiceTypeOptions = [
  { label: '电子发票', value: 'electronic' },
  { label: '纸质发票', value: 'paper' },
  { label: '增值税专用发票', value: 'vat' }
]

const SETTING_PREFIX = 'trade:'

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
        const val = item.value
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
      await supabase.from('system_settings').upsert(
        { key: settingKey, value: value, description: `交易设置 - ${key}` },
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
  <div class="trade-setting">
    <n-card title="交易设置">
      <n-form ref="formRef" :model="formData" label-placement="left" label-width="140px" style="max-width: 600px;">
        <n-divider title-placement="left">订单设置</n-divider>

        <n-form-item label="自动取消时间" path="orderAutoCancel">
          <n-input-number v-model:value="formData.orderAutoCancel" :min="1" style="width: 200px">
            <template #suffix>分钟</template>
          </n-input-number>
          <span style="margin-left: 12px; color: #999; font-size: 12px;">未付款订单自动取消时间</span>
        </n-form-item>

        <n-form-item label="自动收货时间" path="orderAutoReceive">
          <n-input-number v-model:value="formData.orderAutoReceive" :min="1" style="width: 200px">
            <template #suffix>天</template>
          </n-input-number>
          <span style="margin-left: 12px; color: #999; font-size: 12px;">发货后自动确认收货时间</span>
        </n-form-item>

        <n-form-item label="自动好评时间" path="orderAutoComment">
          <n-input-number v-model:value="formData.orderAutoComment" :min="1" style="width: 200px">
            <template #suffix>天</template>
          </n-input-number>
          <span style="margin-left: 12px; color: #999; font-size: 12px;">收货后自动五星好评时间</span>
        </n-form-item>

        <n-divider title-placement="left">支付设置</n-divider>

        <n-form-item label="微信支付" path="enableWechatPay">
          <n-switch v-model:value="formData.enableWechatPay" />
        </n-form-item>

        <n-form-item label="支付宝支付" path="enableAlipay">
          <n-switch v-model:value="formData.enableAlipay" />
        </n-form-item>

        <n-form-item label="余额支付" path="enableBalance">
          <n-switch v-model:value="formData.enableBalance" />
        </n-form-item>

        <n-form-item label="最低支付金额" path="minPayAmount">
          <n-input-number v-model:value="formData.minPayAmount" :min="0.01" :precision="2" style="width: 200px">
            <template #prefix>¥</template>
          </n-input-number>
        </n-form-item>

        <n-divider title-placement="left">退款设置</n-divider>

        <n-form-item label="允许退款" path="enableRefund">
          <n-switch v-model:value="formData.enableRefund" />
        </n-form-item>

        <n-form-item label="退款期限" path="refundDeadline">
          <n-input-number v-model:value="formData.refundDeadline" :min="1" style="width: 200px">
            <template #suffix>天</template>
          </n-input-number>
          <span style="margin-left: 12px; color: #999; font-size: 12px;">收货后可申请退款的天数</span>
        </n-form-item>

        <n-form-item label="自动退款" path="autoRefund">
          <n-switch v-model:value="formData.autoRefund" />
          <span style="margin-left: 12px; color: #999; font-size: 12px;">商家超时未处理自动退款</span>
        </n-form-item>

        <n-form-item label="退款原因" path="refundReason">
          <n-input v-model:value="formData.refundReason" type="textarea" :rows="4" placeholder="每行一个原因" />
        </n-form-item>

        <n-divider title-placement="left">发票设置</n-divider>

        <n-form-item label="开启发票" path="enableInvoice">
          <n-switch v-model:value="formData.enableInvoice" />
        </n-form-item>

        <n-form-item label="发票类型" path="invoiceType">
          <n-select v-model:value="formData.invoiceType" :options="invoiceTypeOptions" style="width: 200px" />
        </n-form-item>

        <n-form-item label="税率" path="invoiceTaxRate">
          <n-input-number v-model:value="formData.invoiceTaxRate" :min="0" :max="100" style="width: 200px">
            <template #suffix>%</template>
          </n-input-number>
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
.trade-setting {
  height: 100%;
}
</style>
