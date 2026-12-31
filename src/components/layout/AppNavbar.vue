<template>
  <v-app-bar flat height="72" class="border-b border-gray-200 bg-white">
    <router-link
      to="/"
      class="ml-[16px] text-xl font-bold tracking-tight text-primary no-underline sm:ml-[40px]"
    >
      LocVenteBien
    </router-link>

    <v-spacer />

    <nav
      class="mr-[16px] flex items-center gap-1 sm:mr-[40px] sm:gap-4"
      aria-label="Menu principal"
    >
      <v-btn
        v-if="!isLoggedIn"
        to="/login"
        variant="outlined"
        rounded="pill"
        class="login-button normal-case tracking-normal"
      >
        Se connecter
      </v-btn>

      <template v-else>
        <!-- Icônes seules sur téléphone, faute de place -->
        <v-btn
          to="/dashboard"
          variant="text"
          class="normal-case tracking-normal"
          aria-label="Tableau de bord"
        >
          <v-icon icon="mdi-view-dashboard-outline" class="sm:!hidden" />
          <span class="hidden sm:inline">Tableau de bord</span>
        </v-btn>

        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          class="normal-case tracking-normal"
          aria-label="Se déconnecter"
          @click="handleLogout"
        >
          <v-icon icon="mdi-logout" class="sm:!hidden" />
          <span class="hidden sm:inline">Se déconnecter</span>
        </v-btn>
      </template>
    </nav>
  </v-app-bar>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { logout } from '@/service/authService'
import { isLoggedIn } from '@/service/session'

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
