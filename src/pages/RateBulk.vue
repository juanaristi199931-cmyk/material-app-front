<template>
  <q-page>
    <bulk-rates ref="bulk" />
  </q-page>
</template>

<script>
import BulkRates from 'components/rate/BulkRates.vue';

export default {
  name: 'RateBulkPage',
  components: { BulkRates },
  beforeRouteLeave(to, from, next) {
    // Si la sesión ya se cerró no hay nada que preguntar.
    if (!localStorage.getItem('tokenMC') || !this.$refs.bulk || !this.$refs.bulk.pending) {
      next();
      return;
    }
    this.$q.dialog({
      title: 'Tarifas sin guardar',
      message: 'Si sale de esta pantalla se pierden las filas que no ha guardado.',
      cancel: { label: 'Seguir aquí', flat: true, noCaps: true },
      ok: { label: 'Salir sin guardar', color: 'negative', noCaps: true },
    }).onOk(() => next()).onCancel(() => next(false)).onDismiss(() => {});
  },
};
</script>
