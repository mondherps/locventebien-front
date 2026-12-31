<template>
  <v-app-bar flat height="72" class="border-b border-gray-200 bg-white">
    <router-link
      to="/"
      class="ms-[16px] text-xl max-[359px]:text-base font-bold tracking-tight text-primary no-underline sm:ms-[40px]"
    >
      LocVenteBien
    </router-link>

    <v-spacer />

    <nav
      class="me-[16px] flex items-center gap-1 sm:me-[40px] sm:gap-4"
      :aria-label="t('nav.label')"
    >
      <LanguageSwitch v-if="!frenchOnlyPage" />
      <v-btn
        v-if="!isLoggedIn"
        to="/login"
        variant="outlined"
        rounded="pill"
        class="login-button normal-case tracking-normal"
      >
        {{ t('nav.login') }}
      </v-btn>

      <template v-else>
        <!-- Icônes seules sur téléphone, faute de place -->
        <v-btn
          to="/dashboard"
          variant="text"
          class="normal-case tracking-normal"
          :aria-label="t('nav.dashboard')"
        >
          <v-icon icon="mdi-view-dashboard-outline" class="sm:!hidden" />
          <span class="hidden sm:inline">{{ t('nav.dashboard') }}</span>
        </v-btn>

        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          class="normal-case tracking-normal"
          :aria-label="t('nav.logout')"
          @click="handleLogout"
        >
          <v-icon icon="mdi-logout" class="sm:!hidden" />
          <span class="hidden sm:inline">{{ t('nav.logout') }}</span>
        </v-btn>
      </template>
    </nav>
  </v-app-bar>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import LanguageSwitch from '@/components/layout/LanguageSwitch.vue'
import { frenchOnlyPage } from '@/i18n'
import { logout } from '@/service/authService'
import { isLoggedIn } from '@/service/session'

const { t } = useI18n()
const router = useRouter()

function handleLogout() {
  logout()
  router.push('/login')
}
</script>

<style scoped>
.login-button {
  border-color: #dddddd;
  text-transform: none;
}
</style>
