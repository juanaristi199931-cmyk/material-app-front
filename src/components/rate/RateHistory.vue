<template>
  <q-dialog v-model="show">
    <q-card style="width: 1000px; max-width: 95vw;">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Historial de la tarifa {{ id }}</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup aria-label="Cerrar" />
      </q-card-section>
      <q-card-section style="max-height: 75vh" class="scroll">
        <p v-if="!events.length" class="text-grey-8">
          No tiene movimientos registrados. Se creó antes de este control.
        </p>
        <q-markup-table v-else dense flat bordered wrap-cells>
          <thead>
            <tr>
              <th class="text-left">Fecha</th>
              <th class="text-left">Quién</th>
              <th class="text-left">Qué hizo</th>
              <th class="text-left">Ruta</th>
              <th class="text-left">Vigencia</th>
              <th class="text-right">Material</th>
              <th class="text-right">Flete</th>
              <th class="text-right">Total</th>
              <th class="text-left">Motivo o nota</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="event in events" :key="event.id">
              <td>{{ event.date }}</td>
              <td>{{ event.user || 'Sistema' }}</td>
              <td>{{ actions[event.action] }}</td>
              <td>
                {{ event.data.origin }} → {{ event.data.destiny }}
                <div class="text-caption text-grey-8">{{ event.data.material }}{{ event.data.conveyor ? ` · ${event.data.conveyor}` : '' }}{{ event.data.roundTrip ? ' · Viaje redondo' : '' }}</div>
              </td>
              <td>{{ day(event.data.startDate) }} a {{ event.data.finalDate ? day(event.data.finalDate) : 'sin fecha final' }}</td>
              <td class="text-right">{{ money(event.data.materialPrice) }}</td>
              <td class="text-right">{{ money(event.data.freightPrice) }}</td>
              <td class="text-right">{{ money(event.data.totalPrice) }}</td>
              <td>{{ event.reason }}</td>
            </tr>
          </tbody>
        </q-markup-table>
        <div class="text-subtitle1 q-mt-md">Liquidaciones donde se aplicó</div>
        <p v-if="!settlements.length" class="text-grey-8 q-mb-none">Ninguna.</p>
        <ul v-else class="q-my-xs">
          <li v-for="settlement in settlements" :key="settlement.id">
            {{ settlement.type === 'F' ? 'Fletes' : 'Material' }} {{ settlement.consecutive }}, {{ settlement.date }}:
            {{ settlement.trips === 1 ? '1 viaje' : `${settlement.trips} viajes` }}
          </li>
        </ul>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script>
import { formatDecimal } from '../../helpers/formatDecimal';

export default {
  data() {
    return {
      show: false,
      id: null,
      events: [],
      settlements: [],
      actions: {
        C: 'Creó',
        U: 'Editó',
        D: 'Eliminó',
        A: 'Aprobó',
        R: 'Quitó la aprobación',
      },
    };
  },
  methods: {
    open(id, { events, settlements }) {
      this.id = id;
      this.events = events;
      this.settlements = settlements;
      this.show = true;
    },
    day(date) {
      return date.split('-').reverse().join('/');
    },
    money(value) {
      return value === null ? '' : formatDecimal(value, true, 2, '0.00');
    },
  },
};
</script>
