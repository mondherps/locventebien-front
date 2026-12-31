<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ photos: string[]; title: string }>()
const { t } = useI18n()

// Une photo peut disparaître au redémarrage du serveur : on l'enlève de la galerie
const failedPhotos = ref(new Set<string>())
const visiblePhotos = computed(() => props.photos.filter((photo) => !failedPhotos.value.has(photo)))

// Ordinateur : 1 grande photo, plus 1, 2 ou 4 petites pour que la grille soit toujours pleine
const gridPhotos = computed(() => {
  const count = visiblePhotos.value.length
  return visiblePhotos.value.slice(0, count >= 5 ? 5 : Math.min(count, 3))
})

const dialog = ref(false)
const current = ref(0)
const alt = (index: number) => t('gallery.alt', { n: index + 1, title: props.title })

function onSwipe(event: Event) {
  const strip = event.currentTarget as HTMLElement
  // De droite à gauche, scrollLeft est négatif
  current.value = Math.round(Math.abs(strip.scrollLeft) / strip.clientWidth)
}
</script>

<template>
  <div
    v-if="!visiblePhotos.length"
    class="flex h-[280px] items-center justify-center bg-gray-100 text-gray-500 md:h-[460px] md:rounded-2xl"
  >
    <v-icon icon="mdi-home-outline" size="64" />
  </div>

  <template v-else>
    <!-- Téléphone : photos à faire glisser -->
    <div class="relative md:hidden">
      <div class="strip flex overflow-x-auto" @scroll.passive="onSwipe">
        <button
          v-for="(photo, index) in visiblePhotos"
          :key="photo"
          type="button"
          class="photo-button strip-photo"
          @click="dialog = true"
        >
          <img
            :src="photo"
            :alt="alt(index)"
            loading="lazy"
            decoding="async"
            @error="failedPhotos.add(photo)"
          />
        </button>
      </div>
      <span
        v-if="visiblePhotos.length > 1"
        class="counter pointer-events-none absolute bottom-4 end-4 rounded-full px-3 py-1 text-sm font-semibold text-white"
        aria-hidden="true"
      >
        <bdi dir="ltr">
          {{ Math.min(current + 1, visiblePhotos.length) }} / {{ visiblePhotos.length }}
        </bdi>
      </span>
    </div>

    <!-- Tablette et ordinateur : grille -->
    <div class="relative hidden md:block">
      <div class="photo-grid overflow-hidden rounded-2xl" :data-count="gridPhotos.length">
        <button
          v-for="(photo, index) in gridPhotos"
          :key="photo"
          type="button"
          class="photo-button"
          @click="dialog = true"
        >
          <img
            :src="photo"
            :alt="alt(index)"
            loading="lazy"
            decoding="async"
            @error="failedPhotos.add(photo)"
          />
        </button>
      </div>
      <v-btn
        v-if="visiblePhotos.length > 1"
        rounded="pill"
        color="white"
        class="!absolute bottom-5 end-5 normal-case tracking-normal"
        @click="dialog = true"
      >
        {{ t('gallery.showAll', { n: visiblePhotos.length }, visiblePhotos.length) }}
      </v-btn>
    </div>

    <v-dialog v-model="dialog" fullscreen scrollable :aria-label="t('gallery.label')">
      <div class="h-full overflow-y-auto bg-white">
        <div class="sticky top-0 z-10 bg-white p-3">
          <v-btn
            variant="outlined"
            rounded="pill"
            size="large"
            class="normal-case tracking-normal"
            @click="dialog = false"
          >
            {{ t('gallery.close') }}
          </v-btn>
        </div>
        <div class="mx-auto box-border flex max-w-[860px] flex-col gap-4 p-4">
          <img
            v-for="(photo, index) in visiblePhotos"
            :key="photo"
            :src="photo"
            :alt="alt(index)"
            loading="lazy"
            class="block w-full rounded-[12px]"
            @error="failedPhotos.add(photo)"
          />
        </div>
      </div>
    </v-dialog>
  </template>
</template>

<style scoped>
.photo-button {
  display: block;
  min-width: 0;
  border: 0;
  padding: 0;
  background: #eeeeee;
  cursor: pointer;
}
.photo-button:focus-visible {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: -3px;
}
.photo-button img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.strip {
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
.strip::-webkit-scrollbar {
  display: none;
}
.strip-photo {
  flex: 0 0 100%;
  aspect-ratio: 5 / 4;
  scroll-snap-align: start;
}
.counter {
  background: rgba(0, 0, 0, 0.72);
}
.photo-grid {
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  gap: 8px;
  height: 460px;
}
.photo-grid[data-count='2'] {
  grid-template-columns: 1fr 1fr;
}
.photo-grid[data-count='3'] {
  grid-template: repeat(2, minmax(0, 1fr)) / 2fr 1fr;
}
.photo-grid[data-count='5'] {
  grid-template: repeat(2, minmax(0, 1fr)) / 2fr 1fr 1fr;
}
.photo-grid[data-count='3'] .photo-button:first-child,
.photo-grid[data-count='5'] .photo-button:first-child {
  grid-row: span 2;
}
</style>
