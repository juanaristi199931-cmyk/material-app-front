<template>
  <q-banner v-if="trips.length" dense rounded class="bg-orange-1 text-grey-10 q-mt-md" role="status">
    <template v-slot:avatar>
      <q-icon name="warning" color="orange-9" />
    </template>
    <b>{{ trips.length === 1 ? '1 viaje no se puede liquidar' : `${trips.length} viajes no se pueden liquidar` }}</b>
    porque les falta una tarifa aprobada con valor. No están incluidos en el total.
    <template v-slot:action>
      <q-btn flat dense no-caps color="primary" :label="open ? 'Ocultar' : 'Ver cuáles'" @click="open = !open" />
    </template>
    <div v-if="open" class="trips-scroll q-mt-sm">
      <q-markup-table dense flat separator="horizontal" class="bg-transparent">
        <thead>
          <tr>
            <th class="text-left">Fecha</th>
            <th class="text-left">Remisión</th>
            <th class="text-left">Tipo</th>
            <th class="text-left">Origen</th>
            <th class="text-left">Destino</th>
            <th class="text-left">Material</th>
            <th class="text-left">Motivo</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="trip in trips" :key="trip.id">
            <td>{{ trip.date }}</td>
            <td>{{ trip.referralNumber }}</td>
            <td>{{ trip.typeName }}</td>
            <td>{{ trip.originYard }}</td>
            <td>{{ trip.destinyYard }}</td>
            <td>{{ trip.material }}</td>
            <td>{{ trip.rateError }}</td>
          </tr>
        </tbody>
      </q-markup-table>
    </div>
  </q-banner>
</template>

<script>
export default {
  props: {
    trips: { type: Array, required: true },
  },
  data() {
    return { open: false };
  },
};
</script>

<style scoped>
.trips-scroll {
  max-height: 260px;
  overflow: auto;
}
</style>
