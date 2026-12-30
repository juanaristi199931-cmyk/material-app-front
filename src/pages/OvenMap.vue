<template>
  <q-page>
    <oven-map />
  </q-page>
</template>

<script>
import OvenMap from 'components/ovenMap/OvenMap.vue';

export default {
  name: 'OvenMapPage',
  components: { OvenMap },
};
</script>
