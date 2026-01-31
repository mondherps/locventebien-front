<template>
  <div>
    <!-- HERO -->
    <section
      class="relative h-[85vh] bg-cover bg-center"
      style="background-image: url('https://images.unsplash.com/photo-1502673530728-f79b4cab31b1')"
    >
      <div class="absolute inset-0 bg-black/40"></div>

      <!-- Search bar -->
      <div class="relative z-10 flex items-center justify-center h-full px-6">
        <v-card class="w-full max-w-5xl rounded-2xl p-6 shadow-2xl" elevation="0">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <v-text-field label="Destination" variant="outlined" hide-details />
            <v-text-field label="Arrivée" type="date" variant="outlined" hide-details />
            <v-text-field label="Départ" type="date" variant="outlined" hide-details />
            <v-btn color="primary" size="large" class="rounded-xl"> Rechercher </v-btn>
          </div>
        </v-card>
      </div>
    </section>

    <!-- LISTINGS -->
    <section class="max-w-7xl mx-auto px-6 py-16">
      <h2 class="text-2xl font-semibold mb-8">Logements populaires</h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <v-card
          v-for="n in 8"
          :key="n"
          class="rounded-2xl overflow-hidden hover:shadow-xl transition"
          elevation="0"
        >
          <img
            src="https://images.unsplash.com/photo-1568605114967-8130f3a36994"
            class="h-48 w-full object-cover"
          />

          <div class="p-4">
            <h3 class="font-semibold">Appartement moderne</h3>
            <p class="text-sm text-gray-500">Paris · 2 voyageurs</p>
            <p class="mt-2 font-semibold">
              120€ <span class="text-sm font-normal text-gray-500">/ nuit</span>
            </p>
          </div>
        </v-card>
      </div>
    </section>
  </div>
</template>
