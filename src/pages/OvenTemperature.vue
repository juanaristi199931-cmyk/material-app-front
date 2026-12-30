<template>
  <q-page>
    <oven-temperature />
  </q-page>
</template>

<script>
import OvenTemperature from 'components/ovenTemperature/OvenTemperature.vue';

export default {
  name: 'OvenTemperaturePage',
  components: { OvenTemperature },
};
</script>
