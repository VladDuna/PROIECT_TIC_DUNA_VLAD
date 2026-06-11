<template>
  <section class="coverage-shell" :class="{ 'coverage-shell--compact': compact }">
    <div v-if="showHeader" class="coverage-header">
      <div>
        <div class="section-kicker">
          <v-icon size="18">mdi-map-outline</v-icon>
          Zonă de acoperire
        </div>
        <h2>{{ title }}</h2>
        <p>{{ subtitle }}</p>
      </div>

      <div class="coverage-stats">
        <div class="coverage-stat-card">
          <v-icon color="info" size="26">mdi-city-variant-outline</v-icon>
          <strong>București</strong>
          <span>zona principală</span>
        </div>
        <div class="coverage-stat-card">
          <v-icon color="success" size="26">mdi-map-marker-radius-outline</v-icon>
          <strong>Ilfov apropiat</strong>
          <span>zone selectate</span>
        </div>
      </div>
    </div>

    <div class="coverage-map-frame" :class="{ 'coverage-map-frame--compact': compact }">
      <div ref="mapEl" class="coverage-map"></div>

      <!-- Custom controls instead of Leaflet controls. Leaflet's default + / - were being affected by global CSS. -->
      <div class="coverage-zoom-controls" aria-label="Controale zoom hartă">
        <button type="button" class="coverage-zoom-btn" aria-label="Mărește harta" @click.stop.prevent="zoomIn">
          +
        </button>
        <button type="button" class="coverage-zoom-btn" aria-label="Micșorează harta" @click.stop.prevent="zoomOut">
          −
        </button>
      </div>

      <div class="coverage-map-card">
        <div class="section-kicker section-kicker--small">
          <v-icon size="17">mdi-map-marker-radius-outline</v-icon>
          Arie de acoperire
        </div>
        <h3>București și zone limitrofe</h3>
        <p>
          Livrare disponibilă în București și în localități apropiate din Ilfov, cu zona principală evidențiată pe hartă.
        </p>
        <div class="coverage-tags">
          <span>București</span>
          <span>Ilfov apropiat</span>
          <span>08:00–20:00</span>
        </div>
      </div>

      <div class="coverage-legend">
        <span><i class="legend-dot legend-dot--main"></i> Zonă principală</span>
        <span><i class="legend-dot legend-dot--extended"></i> Extindere livrare</span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const props = defineProps({
  compact: {
    type: Boolean,
    default: false,
  },
  showHeader: {
    type: Boolean,
    default: true,
  },
  title: {
    type: String,
    default: "Ești acasă sau la birou? Suntem în zonă.",
  },
  subtitle: {
    type: String,
    default:
      "CalenDiet livrează în București și în zone limitrofe din Ilfov. Harta marchează aria principală și extinderea de livrare.",
  },
});

const mapEl = ref(null);
let mapInstance = null;

const bucharestCenter = [44.4268, 26.1025];

const mainCoverage = [
  [44.546, 26.018],
  [44.510, 26.186],
  [44.432, 26.236],
  [44.347, 26.174],
  [44.319, 26.026],
  [44.388, 25.947],
  [44.483, 25.947],
];

const extendedCoverage = [
  [44.610, 25.915],
  [44.585, 26.255],
  [44.450, 26.360],
  [44.245, 26.210],
  [44.250, 25.890],
  [44.430, 25.780],
];

const deliveryPoints = [
  { name: "București", coords: [44.4268, 26.1025], main: true },
  { name: "Otopeni", coords: [44.5505, 26.0702] },
  { name: "Voluntari", coords: [44.4904, 26.1847] },
  { name: "Chiajna", coords: [44.4605, 25.9734] },
  { name: "Popești-Leordeni", coords: [44.3833, 26.1667] },
];

function zoomIn() {
  if (mapInstance) {
    mapInstance.zoomIn();
  }
}

function zoomOut() {
  if (mapInstance) {
    mapInstance.zoomOut();
  }
}

onMounted(() => {
  if (!mapEl.value) return;

  mapInstance = L.map(mapEl.value, {
    center: bucharestCenter,
    zoom: props.compact ? 9 : 10,
    minZoom: 8,
    maxZoom: 14,
    zoomControl: false,
    attributionControl: true,
    scrollWheelZoom: false,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(mapInstance);

  L.polygon(mainCoverage, {
    color: "#00a86b",
    weight: 3,
    fillColor: "#27c46a",
    fillOpacity: 0.32,
  })
    .addTo(mapInstance)
    .bindPopup("Zonă principală de livrare: București");

  L.polygon(extendedCoverage, {
    color: "#00a86b",
    weight: 2,
    dashArray: "8 8",
    fillColor: "#27c46a",
    fillOpacity: 0.12,
  })
    .addTo(mapInstance)
    .bindPopup("Zonă extinsă de livrare: Ilfov apropiat");

  deliveryPoints.forEach((point) => {
    L.circleMarker(point.coords, {
      radius: point.main ? 11 : 7,
      color: point.main ? "#00b35a" : "#1e88e5",
      fillColor: point.main ? "#00c853" : "#2196f3",
      fillOpacity: 0.9,
      weight: 2,
    })
      .addTo(mapInstance)
      .bindPopup(point.name);
  });

  setTimeout(() => {
    mapInstance?.invalidateSize();
  }, 250);
});

onBeforeUnmount(() => {
  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }
});
</script>

<style scoped>
.coverage-shell {
  width: 100%;
  border-radius: 34px;
  padding: 26px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    radial-gradient(circle at top left, rgba(30, 120, 65, 0.24), transparent 45%),
    linear-gradient(135deg, rgba(8, 18, 14, 0.96), rgba(13, 14, 17, 0.94));
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.26);
}

.coverage-shell--compact {
  padding: 22px;
}

.coverage-header {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.7fr);
  gap: 22px;
  align-items: end;
  margin-bottom: 22px;
}

.section-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  color: #2da7ff;
  background: rgba(22, 128, 204, 0.17);
  border: 1px solid rgba(45, 167, 255, 0.35);
  text-transform: uppercase;
  letter-spacing: 0.11em;
  font-size: 0.78rem;
  font-weight: 900;
}

.section-kicker--small {
  font-size: 0.68rem;
  padding: 7px 12px;
}

.coverage-header h2 {
  margin: 18px 0 8px;
  max-width: 820px;
  font-size: clamp(2rem, 4vw, 3.7rem);
  line-height: 0.95;
  letter-spacing: -0.055em;
}

.coverage-header p {
  margin: 0;
  max-width: 760px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 1.05rem;
  line-height: 1.65;
}

.coverage-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.coverage-stat-card {
  min-height: 96px;
  padding: 18px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.11);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.coverage-stat-card strong,
.coverage-stat-card span {
  display: block;
}

.coverage-stat-card strong {
  margin-top: 10px;
  font-size: 1rem;
}

.coverage-stat-card span {
  color: rgba(255, 255, 255, 0.62);
}

.coverage-map-frame {
  position: relative;
  overflow: hidden;
  min-height: 500px;
  width: 100%;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.13);
  background: rgba(0, 0, 0, 0.25);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.34);
}

.coverage-map-frame--compact {
  min-height: 420px;
}

.coverage-map {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.coverage-zoom-controls {
  position: absolute;
  top: 22px;
  right: 22px;
  z-index: 80;
  display: grid;
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.25);
  background: #eef5ec;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.32);
}

.coverage-zoom-btn {
  width: 48px;
  height: 44px;
  appearance: none;
  border: 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.18);
  background: #eef5ec;
  color: #111;
  font-size: 1.75rem;
  font-weight: 900;
  line-height: 1;
  text-align: center;
  text-decoration: none !important;
  cursor: pointer;
  opacity: 1 !important;
  visibility: visible !important;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.coverage-zoom-btn:last-child {
  border-bottom: 0;
}

.coverage-zoom-btn:hover,
.coverage-zoom-btn:focus,
.coverage-zoom-btn:active {
  background: #d9ead7;
  color: #050505;
  outline: none;
  box-shadow: none;
  text-decoration: none !important;
}

.coverage-map-card {
  position: absolute;
  top: 26px;
  left: 26px;
  z-index: 50;
  max-width: 390px;
  padding: 22px;
  border-radius: 24px;
  color: #fff;
  background: rgba(14, 27, 22, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow: 0 20px 55px rgba(0, 0, 0, 0.36);
  backdrop-filter: blur(8px);
}

.coverage-map-card h3 {
  margin: 14px 0 8px;
  font-size: clamp(1.55rem, 2.8vw, 2.25rem);
  line-height: 0.94;
  letter-spacing: -0.045em;
}

.coverage-map-card p {
  margin: 0;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.6;
}

.coverage-tags,
.coverage-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.coverage-tags {
  margin-top: 16px;
}

.coverage-tags span,
.coverage-legend span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 900;
}

.coverage-tags span {
  padding: 8px 12px;
  color: #48adff;
  background: rgba(33, 150, 243, 0.17);
}

.coverage-legend {
  position: absolute;
  left: 28px;
  bottom: 24px;
  z-index: 50;
  padding: 10px 14px;
  border-radius: 999px;
  color: #fff;
  background: rgba(8, 20, 15, 0.91);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.28);
}

.legend-dot {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  display: inline-block;
}

.legend-dot--main {
  background: #00c853;
}

.legend-dot--extended {
  background: rgba(0, 168, 107, 0.45);
  border: 1px solid #00a86b;
}

:deep(.leaflet-container) {
  width: 100%;
  height: 100%;
  background: #d7e5cf;
  font-family: inherit;
}

/* Hide default controls completely; custom controls above are always visible. */
:deep(.leaflet-control-zoom) {
  display: none !important;
}

:deep(.leaflet-control-attribution) {
  font-size: 0.68rem;
  background: rgba(255, 255, 255, 0.75);
}

:deep(.leaflet-popup-content-wrapper),
:deep(.leaflet-popup-tip) {
  background: rgba(255, 255, 255, 0.94);
  color: #1b1b1b;
}

@media (max-width: 960px) {
  .coverage-header {
    grid-template-columns: 1fr;
  }

  .coverage-stats {
    grid-template-columns: 1fr;
  }

  .coverage-map-frame,
  .coverage-map-frame--compact {
    min-height: 560px;
  }

  .coverage-map-card {
    right: 18px;
    left: 18px;
    max-width: none;
  }

  .coverage-zoom-controls {
    top: auto;
    right: 18px;
    bottom: 80px;
  }

  .coverage-legend {
    left: 18px;
    right: 18px;
    bottom: 18px;
    justify-content: center;
  }
}
</style>
