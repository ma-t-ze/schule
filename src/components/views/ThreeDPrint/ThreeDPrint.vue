<template>
  <div class="page">
    <StartOverlay v-if="!$route.query.overview" />

    <BurgerMenu
      :show-button="Boolean($route.query.overview)"
      @game="goToGame"
      @gruppenpuzzle="showOverlay = true"
      @restart="restart"
    />

    <div class="menu">
      <h1 class="menu-title">Die wichtigsten 3D-Druckverfahren</h1>
      <h2 class="menu-subtitle">Tippt entsprechend eurer Rolle auf ein Thema (z. B. Schmelzschichtverfahren (FDM) für die Rolle FDM-1) und folgt der Aufgabenbeschreibung.</h2>
      <RouterLink to="/fdm" class="button">Schmelzschichtverfahren (FDM)</RouterLink>
      <RouterLink to="/sla" class="button">Lichthärtungsverfahren (SLA)</RouterLink>
      <RouterLink to="/sls" class="button">Laserverschmelzung von Pulver (SLS)</RouterLink>
      <RouterLink to="/results" class="button">Ergebnisse</RouterLink>
    </div>

    <GruppenpuzzleOverlay
      :open="showOverlay"
      :closable="!$route.query.gruppenpuzzle"
      @close="showOverlay = false"
      @overview="goToOverview"
    />
  </div>
</template>

<script>
import StartOverlay from './components/StartOverlay.vue'
import BurgerMenu from './components/BurgerMenu.vue'
import GruppenpuzzleOverlay from './components/GruppenpuzzleOverlay.vue'

export default {
  name: 'ThreeDPrint',

  components: { StartOverlay, BurgerMenu, GruppenpuzzleOverlay },

  data() {
    return {
      showOverlay: false
    }
  },

  created() {
    if (this.$route.query.gruppenpuzzle) {
      this.showOverlay = true
    }
  },

  methods: {
    goToGame() {
      this.showOverlay = false
      const overlay = this.$el.querySelector('.overlay')
      const content = this.$el.querySelector('.overlay-content')
      if (overlay) overlay.scrollTop = 0
      if (content) content.scrollTop = 0
      this.$router.push('/game')
    },

    restart() {
      this.$router.push('/3dprint')
    },

    goToOverview() {
      this.showOverlay = false
      this.$router.push('/3dprint?overview=true')
    }
  }
}
</script>

<style scoped>
.page {
  position: fixed;
  inset: 0;
  overflow: hidden;
}

.menu {
  position: fixed;
  inset: 0;

  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  gap: 20px;
}

.menu-title {
  margin-top: 24px;
  font-size: 42px;
  font-weight: bold;
  margin-bottom: 8px;
  text-align: center;
}

.menu-subtitle {
  margin-top: 24px;
  font-size: 20px;
  font-weight: normal;
  color: #555;
  margin-bottom: 24px;
  text-align: center;
  max-width: 50%;
}

.button {
  width: 340px;
  padding: 16px;

  border-radius: 8px;

  text-align: center;
  text-decoration: none;

  background: #222;
  color: white;

  font-size: 18px;
}

.button:hover {
  opacity: 0.85;
}
</style>
