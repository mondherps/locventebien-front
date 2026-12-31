<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { login, loginErrorKey } from '@/service/authService'

const { t } = useI18n()
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorKey = ref('')
const slowServer = ref(false)
let slowServerTimer: ReturnType<typeof setTimeout> | undefined
const router = useRouter()
const route = useRoute()

// Page demandée avant la redirection vers /login (chemins internes uniquement)
function redirectTarget(): string {
  const redirect = route.query.redirect
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect
  }
  return '/dashboard'
}

async function handleLogin() {
  errorKey.value = ''
  loading.value = true
  slowServerTimer = setTimeout(() => {
    slowServer.value = true
  }, 3000)

  try {
    await login(email.value, password.value)
    router.push(redirectTarget())
  } catch (err) {
    errorKey.value = loginErrorKey(err)
  } finally {
    clearTimeout(slowServerTimer)
    slowServer.value = false
    loading.value = false
  }
}

onBeforeUnmount(() => clearTimeout(slowServerTimer))
</script>

<template>
  <div class="min-h-screen flex">
    <!-- Image plein écran -->
    <div
      class="hidden lg:flex w-1/2 relative bg-cover bg-center"
      style="background-image: url('https://images.unsplash.com/photo-1505691938895-1758d7feb511')"
    >
      <div class="absolute inset-0 bg-black/40"></div>
      <div class="relative z-10 flex items-end p-12 text-white">
        <h2 class="text-3xl font-semibold leading-snug max-w-md">
          {{ t('login.tagline') }}
        </h2>
      </div>
    </div>

    <!-- Formulaire -->
    <div class="flex flex-1 items-center justify-center px-6">
      <v-card elevation="0" class="w-full max-w-md rounded-2xl p-8 shadow-xl">
        <h1 class="text-2xl font-semibold mb-2">{{ t('login.title') }}</h1>
        <p class="text-gray-500 mb-6">{{ t('login.subtitle') }}</p>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <v-text-field
            v-model="email"
            :label="t('login.email')"
            type="email"
            variant="outlined"
            density="comfortable"
            hide-details
            :disabled="loading"
            required
          />

          <v-text-field
            v-model="password"
            :label="t('login.password')"
            type="password"
            variant="outlined"
            density="comfortable"
            hide-details
            :disabled="loading"
            required
          />

          <v-alert v-if="slowServer" type="info" variant="tonal" density="compact" class="text-sm">
            {{ t('common.slowServer') }}
          </v-alert>

          <v-alert
            v-else-if="errorKey"
            type="error"
            variant="tonal"
            density="compact"
            class="text-sm"
          >
            {{ t(errorKey) }}
          </v-alert>

          <v-btn
            type="submit"
            color="primary"
            size="large"
            block
            :loading="loading"
            :disabled="loading"
            class="mt-2 rounded-xl"
          >
            {{ errorKey ? t('common.retry') : t('login.submit') }}
          </v-btn>
        </form>

        <div class="mt-6 text-center text-sm text-gray-500">
          {{ t('login.noAccount') }}
          <span class="text-primary cursor-pointer hover:underline">
            {{ t('login.register') }}
          </span>
        </div>
      </v-card>
    </div>
  </div>
</template>
