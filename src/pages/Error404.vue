<template>
  <div :class="['container', { 'container--test': $branding.isTestEnv }]">
    <div class="image-wrapper">
      <img
        :src="$branding.logoRectangle"
        alt="Logo"
        class="centered-image"
      >
      <img
        :src="$branding.logoCircle"
        alt="Logo"
        class="centered-image centered-image--circle"
      >
    </div>
    <p class="centered-text">Presiona <span class="shortcut">Control + Shift + R</span>.</p>
    <q-btn
      class="centered-button"
      color="white"
      text-color="black"
      unelevated
      to="/home"
      label="Ir a inicio"
      no-caps
    />
  </div>
</template>

<style>
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background-color: #111111;
}

.container--test {
  background-color: #1B5E20;
}

.image-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 75%;
  margin: 20px auto;
}

.centered-image {
  max-width: 45%;
}

.centered-image--circle {
  max-width: 200px;
}

.centered-text {
  font-size: 24px;
  text-align: center;
  opacity: 0.7;
  font-weight: bold;
  color: white;
}

.shortcut {
  font-family: monospace;
}
</style>
