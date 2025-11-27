<script setup>
import { NMessageProvider, NConfigProvider, zhCN, dateZhCN } from 'naive-ui'
</script>

<template>
  <n-config-provider :locale="zhCN" :date-locale="dateZhCN" class="app-container">
    <n-message-provider>
      <router-view />
    </n-message-provider>
  </n-config-provider>
</template>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
}
</style>
