<template>
  <div class="location-map-container">
    <div :id="mapId" class="location-map"></div>
  </div>
</template>

<script setup lang="ts">
import { shallowRef, watch, onMounted } from 'vue';
import L from 'leaflet';

const props = defineProps<{
  lat: number;
  lng: number;
}>();
const emit = defineEmits<{
  (e: 'update:position', lat: number, lng: number): void;
}>();

const map = shallowRef<L.Map | null>(null);
const marker = shallowRef<L.Marker | null>(null);
const mapId = `map-${Math.random().toString(36).substr(2, 9)}`; // ID unique

onMounted(() => {
  console.log('LocationMap mounted with ID:', mapId);
  map.value = L.map(mapId).setView([props.lat, props.lng], 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
  }).addTo(map.value);

  marker.value = L.marker([props.lat, props.lng], { draggable: true }).addTo(map.value);

  // Émettre la position quand on déplace le marqueur
  marker.value.on('dragend', (e: any) => {
    const { lat, lng } = marker.value!.getLatLng();
    console.log('Marker dragged to:', lat, lng);
    emit('update:position', lat, lng);
  });

  // Permettre le clic sur la carte pour déplacer le marqueur
  map.value.on('click', (e: L.LeafletMouseEvent) => {
    const { lat, lng } = e.latlng;
    console.log('Map clicked at:', lat, lng);
    if (marker.value) {
      marker.value.setLatLng([lat, lng]);
    }
    emit('update:position', lat, lng);
  });
});

watch(() => [props.lat, props.lng] as const, ([newLat, newLng]) => {
  if (marker.value) {
    marker.value.setLatLng([newLat, newLng]);
    map.value?.setView([newLat, newLng], map.value.getZoom());
  }
});
</script>

<style scoped>
.location-map-container {
  width: 100%;
  height: 220px;
  margin-top: 1rem;
}
.location-map {
  width: 100%;
  height: 100%;
  border-radius: 1rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
@media (min-width: 640px) {
  .location-map-container {
    height: 300px;
  }
}
</style>
