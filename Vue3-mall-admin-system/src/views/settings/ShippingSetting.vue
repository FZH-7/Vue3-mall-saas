<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NTag,
  NPopconfirm,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSwitch,
  NSelect,
  NTabs,
  NTabPane,
  NSpin,
  useMessage
} from 'naive-ui'
import { supabase } from '@/lib/supabase'

const message = useMessage()
const loading = ref(false)

// 物流公司
const showCompanyModal = ref(false)
const companyModalTitle = ref('添加物流公司')
const companyFormData = reactive({
  id: null,
  name: '',
  code: '',
  sort: 0,
  status: true
})

const companyColumns = [
  { title: 'ID', key: 'id', width: 80 },
  { title: '物流公司', key: 'name', width: 150 },
  { title: '编码', key: 'code', width: 120 },
  { title: '排序', key: 'sort', width: 80 },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status ? 'success' : 'default' }, { default: () => row.status ? '启用' : '禁用' })
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    render(row) {
      return h(NSpace, {}, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEditCompany(row) }, { default: () => '编辑' }),
          h(NPopconfirm, { onPositiveClick: () => handleDeleteCompany(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除吗？'
          })
        ]
      })
    }
  }
]

const companyData = ref([])

const fetchCompanies = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('shipping_companies').select('*').order('sort', { ascending: true })
    if (error) throw error
    companyData.value = data
  } catch (error) {
    message.error('获取物流公司失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchCompanies())

// 运费模板
const showTemplateModal = ref(false)
const templateModalTitle = ref('添加运费模板')
const templateFormData = reactive({
  id: null,
  name: '',
  type: 1,
  defaultFee: 0,
  defaultNum: 1,
  extraFee: 0,
  extraNum: 1,
  freeAmount: 0,
  status: true
})

const templateTypeOptions = [
  { label: '按件数', value: 1 },
  { label: '按重量', value: 2 },
  { label: '按体积', value: 3 }
]

const templateColumns = [
  { title: 'ID', key: 'id', width: 80 },
  { title: '模板名称', key: 'name', width: 150 },
  {
    title: '计费方式',
    key: 'type',
    width: 100,
    render(row) {
      const types = { 1: '按件数', 2: '按重量', 3: '按体积' }
      return types[row.type]
    }
  },
  { title: '首费', key: 'defaultFee', width: 100, render: (row) => `¥${row.defaultFee}` },
  { title: '续费', key: 'extraFee', width: 100, render: (row) => `¥${row.extraFee}` },
  { title: '包邮金额', key: 'freeAmount', width: 100, render: (row) => row.freeAmount > 0 ? `¥${row.freeAmount}` : '不包邮' },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: row.status ? 'success' : 'default' }, { default: () => row.status ? '启用' : '禁用' })
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    render(row) {
      return h(NSpace, {}, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEditTemplate(row) }, { default: () => '编辑' }),
          h(NPopconfirm, { onPositiveClick: () => handleDeleteTemplate(row) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除吗？'
          })
        ]
      })
    }
  }
]

const templateData = ref([
  { id: 1, name: '全国包邮', type: 1, defaultFee: 0, defaultNum: 1, extraFee: 0, extraNum: 1, freeAmount: 0, status: true },
  { id: 2, name: '江浙沪包邮', type: 1, defaultFee: 10, defaultNum: 1, extraFee: 5, extraNum: 1, freeAmount: 99, status: true },
  { id: 3, name: '按重量计费', type: 2, defaultFee: 12, defaultNum: 1, extraFee: 8, extraNum: 1, freeAmount: 199, status: true }
])

// 物流公司操作
const handleAddCompany = () => {
  companyModalTitle.value = '添加物流公司'
  Object.assign(companyFormData, { id: null, name: '', code: '', sort: 0, status: true })
  showCompanyModal.value = true
}

const handleEditCompany = (row) => {
  companyModalTitle.value = '编辑物流公司'
  Object.assign(companyFormData, row)
  showCompanyModal.value = true
}

const handleDeleteCompany = (row) => {
  companyData.value = companyData.value.filter(item => item.id !== row.id)
  message.success('删除成功')
}

const handleSubmitCompany = () => {
  if (companyFormData.id) {
    const index = companyData.value.findIndex(item => item.id === companyFormData.id)
    if (index > -1) companyData.value[index] = { ...companyFormData }
    message.success('编辑成功')
  } else {
    companyData.value.push({ ...companyFormData, id: Date.now() })
    message.success('添加成功')
  }
  showCompanyModal.value = false
}

// 运费模板操作
const handleAddTemplate = () => {
  templateModalTitle.value = '添加运费模板'
  Object.assign(templateFormData, { id: null, name: '', type: 1, defaultFee: 0, defaultNum: 1, extraFee: 0, extraNum: 1, freeAmount: 0, status: true })
  showTemplateModal.value = true
}

const handleEditTemplate = (row) => {
  templateModalTitle.value = '编辑运费模板'
  Object.assign(templateFormData, row)
  showTemplateModal.value = true
}

const handleDeleteTemplate = (row) => {
  templateData.value = templateData.value.filter(item => item.id !== row.id)
  message.success('删除成功')
}

const handleSubmitTemplate = () => {
  if (templateFormData.id) {
    const index = templateData.value.findIndex(item => item.id === templateFormData.id)
    if (index > -1) templateData.value[index] = { ...templateFormData }
    message.success('编辑成功')
  } else {
    templateData.value.push({ ...templateFormData, id: Date.now() })
    message.success('添加成功')
  }
  showTemplateModal.value = false
}
</script>

<template>
  <div class="shipping-setting">
    <n-card title="物流设置">
      <n-tabs type="line">
        <n-tab-pane name="company" tab="物流公司">
          <div class="action-bar">
            <n-button type="primary" @click="handleAddCompany">添加物流公司</n-button>
          </div>
          <n-data-table :columns="companyColumns" :data="companyData" :bordered="false" striped />
        </n-tab-pane>

        <n-tab-pane name="template" tab="运费模板">
          <div class="action-bar">
            <n-button type="primary" @click="handleAddTemplate">添加运费模板</n-button>
          </div>
          <n-data-table :columns="templateColumns" :data="templateData" :bordered="false" striped />
        </n-tab-pane>
      </n-tabs>
    </n-card>

    <!-- 物流公司弹窗 -->
    <n-modal v-model:show="showCompanyModal" preset="dialog" :title="companyModalTitle" style="width: 450px">
      <n-form :model="companyFormData" label-placement="left" label-width="80px">
        <n-form-item label="公司名称">
          <n-input v-model:value="companyFormData.name" placeholder="请输入物流公司名称" />
        </n-form-item>
        <n-form-item label="公司编码">
          <n-input v-model:value="companyFormData.code" placeholder="请输入编码（如SF）" />
        </n-form-item>
        <n-form-item label="排序">
          <n-input-number v-model:value="companyFormData.sort" :min="0" style="width: 100%" />
        </n-form-item>
        <n-form-item label="状态">
          <n-switch v-model:value="companyFormData.status" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-space>
          <n-button @click="showCompanyModal = false">取消</n-button>
          <n-button type="primary" @click="handleSubmitCompany">确定</n-button>
        </n-space>
      </template>
    </n-modal>

    <!-- 运费模板弹窗 -->
    <n-modal v-model:show="showTemplateModal" preset="dialog" :title="templateModalTitle" style="width: 500px">
      <n-form :model="templateFormData" label-placement="left" label-width="80px">
        <n-form-item label="模板名称">
          <n-input v-model:value="templateFormData.name" placeholder="请输入模板名称" />
        </n-form-item>
        <n-form-item label="计费方式">
          <n-select v-model:value="templateFormData.type" :options="templateTypeOptions" />
        </n-form-item>
        <n-form-item label="首费">
          <n-input-number v-model:value="templateFormData.defaultFee" :min="0" :precision="2" style="width: 100%">
            <template #prefix>¥</template>
          </n-input-number>
        </n-form-item>
        <n-form-item label="续费">
          <n-input-number v-model:value="templateFormData.extraFee" :min="0" :precision="2" style="width: 100%">
            <template #prefix>¥</template>
          </n-input-number>
        </n-form-item>
        <n-form-item label="包邮金额">
          <n-input-number v-model:value="templateFormData.freeAmount" :min="0" :precision="2" style="width: 100%">
            <template #prefix>¥</template>
            <template #suffix>0为不包邮</template>
          </n-input-number>
        </n-form-item>
        <n-form-item label="状态">
          <n-switch v-model:value="templateFormData.status" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-space>
          <n-button @click="showTemplateModal = false">取消</n-button>
          <n-button type="primary" @click="handleSubmitTemplate">确定</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.shipping-setting {
  height: 100%;
}

.action-bar {
  margin-bottom: 16px;
}
</style>
