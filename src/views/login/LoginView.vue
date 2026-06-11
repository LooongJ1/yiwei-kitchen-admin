<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const formRef = ref<FormInstance>()

const form = reactive({
  username: '',
  password: ''
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) {
    return
  }

  try {
    await authStore.login(form.username, form.password)
    ElMessage.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.replace(redirect)
  } catch {
    ElMessage.error('登录失败，请检查账号或密码')
  }
}
</script>

<template>
  <div class="login-view">
    <div class="login-view__header">
      <span class="login-view__mark">味</span>
      <h1>一味厨房管理端</h1>
      <p>管理员登录</p>
    </div>

    <el-form
      ref="formRef"
      class="login-view__form"
      :model="form"
      :rules="rules"
      label-position="top"
      @keyup.enter="handleLogin"
    >
      <el-form-item label="管理员账号" prop="username">
        <el-input v-model.trim="form.username" autocomplete="username" size="large" />
      </el-form-item>

      <el-form-item label="密码" prop="password">
        <el-input
          v-model="form.password"
          autocomplete="current-password"
          size="large"
          show-password
          type="password"
        />
      </el-form-item>

      <el-button
        class="login-view__submit"
        type="primary"
        size="large"
        :loading="authStore.loading"
        @click="handleLogin"
      >
        登录
      </el-button>
    </el-form>
  </div>
</template>
