<template>
  <q-page class="">
    <table-vehicle-types />
  </q-page>
</template>

<script>
import TableVehicleTypes from 'components/vehicleType/TableVehicleTypes.vue';

export default {
  components: { TableVehicleTypes },
  data() {
    return {
    };
  },
  name: 'PageVehicleType',
  computed: {
  },
};
</script>
