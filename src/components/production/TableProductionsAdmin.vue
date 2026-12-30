<template>
  <div class="q-pa-md">
    <div class="row items-center q-col-gutter-sm q-mb-sm">
      <q-input class="col-12 col-sm-5" v-model="filter" debounce="300" outlined dense clearable label="Buscar por horno, planta, material o fecha">
        <template v-slot:append><q-icon name="search" /></template>
      </q-input>
      <div class="col text-caption text-grey-8">Aquí se corrige o se borra. Para cargar o descargar use el Mapa de Hornos.</div>
      <div class="col-auto">
        <q-btn flat dense round icon="refresh" aria-label="Actualizar" :loading="loading" @click="load" />
      </div>
    </div>
    <q-banner v-if="error" dense rounded class="bg-red-1 text-red-10 q-mb-md" role="alert">{{ error }}</q-banner>

    <q-table :grid="$q.screen.lt.sm" :data="productions" :columns="columns" row-key="id" :filter="filter" :pagination.sync="pagination" :loading="loading" no-data-label="No hay producciones">
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn flat round dense icon="edit" color="primary" :disable="!can('update')" :aria-label="`Corregir ${props.row.oven_name}`" @click="open(props.row.id)" />
          <q-btn flat round dense icon="delete" color="negative" :disable="!can('delete')" :aria-label="`Borrar ${props.row.oven_name}`" @click="remove(props.row)" />
        </q-td>
      </template>
      <template v-slot:item="props">
        <div class="col-12 q-pa-xs">
          <q-card flat bordered>
            <q-card-section class="q-pb-none">
              <b>{{ props.row.oven_name }}</b> · {{ stateText(props.row) }}
              <div class="text-caption text-grey-8">{{ props.row.batterie_name }} · {{ props.row.yard_name }}</div>
              <div class="text-caption text-grey-8">Cargue {{ moment(props.row.date, props.row.time) }} · Descargue {{ moment(props.row.date_download, props.row.time_download) }}</div>
              <div class="text-caption text-grey-8">{{ props.row.starting_name }}: {{ props.row.capacity }} t · {{ props.row.finished_name }}: {{ props.row.performance_ton }} t</div>
            </q-card-section>
            <q-card-actions align="right">
              <q-btn flat no-caps color="negative" label="Borrar" :disable="!can('delete')" @click="remove(props.row)" />
              <q-btn flat no-caps color="primary" label="Corregir" :disable="!can('update')" @click="open(props.row.id)" />
            </q-card-actions>
          </q-card>
        </div>
      </template>
    </q-table>

    <q-dialog v-model="dialog" :persistent="saving">
      <q-card class="production-dialog">
        <q-form @submit="save">
          <q-card-section>
            <div class="text-h6">Corregir {{ form.oven_name }}</div>
            <div class="text-caption text-grey-8">También se corrigen sus movimientos de inventario.</div>
          </q-card-section>
          <q-card-section class="row q-col-gutter-sm q-pt-none">
            <q-input class="col-6" v-model="form.date" type="date" outlined dense stack-label label="Fecha de cargue" :rules="[required]" />
            <q-input class="col-6" v-model="form.time" type="time" outlined dense stack-label label="Hora" :rules="[required]" />
            <q-input class="col-6" v-model="form.capacity" type="number" step="0.01" outlined dense label="Toneladas que entraron" :rules="[positive]" />
            <q-input v-if="!form.finalized" class="col-6" v-model="form.hours" type="number" step="1" outlined dense label="Horas estimadas" :rules="[positive]" />
            <template v-else>
              <q-input class="col-6" v-model="form.performance_ton" type="number" step="0.01" outlined dense label="Toneladas que salieron" :rules="[positive]" />
              <q-input class="col-6" v-model="form.date_download" type="date" outlined dense stack-label label="Fecha de descargue" :rules="[required]" />
              <q-input class="col-6" v-model="form.time_download" type="time" outlined dense stack-label label="Hora" :rules="[required]" />
            </template>
            <q-select
              v-for="field in materialFields"
              :key="field.key"
              class="col-12"
              v-model="form[field.key]"
              :options="materials"
              option-value="id"
              option-label="name"
              emit-value
              map-options
              outlined
              dense
              :label="field.label"
              :rules="[required]"
            />
          </q-card-section>
          <q-card-section class="q-pt-none">
            <oven-details v-model="form.charge" :fields="chargeDetails" title="Detalle del cargue" />
            <oven-details v-if="form.finalized" v-model="form.discharge" class="q-mt-sm" :fields="dischargeDetails" title="Apagado, apertura y deshorne" />
          </q-card-section>
          <q-card-section v-if="formError" class="q-pt-none text-negative" role="alert">{{ formError }}</q-card-section>
          <q-card-actions align="right" class="q-pa-md">
            <q-btn flat no-caps label="Cancelar" :disable="saving" v-close-popup />
            <q-btn unelevated no-caps type="submit" color="primary" label="Guardar corrección" :loading="saving" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script>
import productionApi from '../../api/production/productionApi';
import materialApi from '../../api/material/materialApi';
import { showNotifications } from '../../helpers/showNotifications';
import { havePermission } from '../../helpers/havePermission';
import { errorText } from '../../helpers/ovens';
import { chargeDetails, dischargeDetails, pickDetails } from '../../helpers/ovenDetails';
import OvenDetails from '../ovenMap/OvenDetails.vue';

export default {
  name: 'TableProductionsAdmin',
  components: { OvenDetails },
  data() {
    const column = (name, label, more) => ({
      name, label, field: name, align: 'left', sortable: true, ...more,
    });
    return {
      columns: [
        column('actions', '', { sortable: false }),
        column('oven_name', 'Horno'),
        column('batterie_name', 'Batería'),
        column('yard_name', 'Planta'),
        column('finalized', 'Estado', { field: (row) => this.stateText(row) }),
        column('date', 'Cargue', { format: (value, row) => this.moment(value, row.time) }),
        column('date_download', 'Descargue', { format: (value, row) => this.moment(value, row.time_download) }),
        column('starting_name', 'Entra'),
        column('capacity', 't', { align: 'right' }),
        column('finished_name', 'Sale'),
        column('performance_ton', 't', { align: 'right' }),
        column('performance', '%', { align: 'right' }),
      ],
      pagination: { rowsPerPage: 50 },
      materialFields: [
        { key: 'starting', label: 'Material que entra' },
        { key: 'medium', label: 'Material en proceso' },
        { key: 'finished', label: 'Material que sale' },
      ],
      productions: [],
      materials: [],
      filter: '',
      form: { charge: {}, discharge: {} },
      chargeDetails,
      dischargeDetails,
      dialog: false,
      formError: '',
      error: '',
      loading: false,
      saving: false,
    };
  },
  mounted() {
    this.load();
  },
  methods: {
    can(action) {
      return havePermission(`productionAdmin.${action}`);
    },
    required: (value) => Boolean(value) || 'Falta este dato',
    positive: (value) => Number(value) > 0 || 'Debe ser mayor que cero',
    stateText: (row) => (row.finalized ? 'Terminada' : 'En cocción (estimado)'),
    moment(date, time) {
      return date ? `${date.split('-').reverse().join('/')} ${(time || '').slice(0, 5)}` : '';
    },
    async load() {
      this.loading = true;
      this.error = '';
      try {
        this.productions = (await productionApi.list()).data.data;
      } catch (error) {
        this.productions = [];
        // El servidor responde 404 cuando aún no hay ninguna.
        if (!error.response || error.response.status !== 404) this.error = errorText(error, 'No se pudieron cargar las producciones.');
      }
      this.loading = false;
    },
    async open(id) {
      this.error = '';
      try {
        const [{ data: { data } }, { data: { data: materials } }] = await Promise.all([
          productionApi.get(id),
          materialApi.list({ displayAll: 1, id: '0' }),
        ]);
        const current = [data.starting, data.medium, data.finished];
        this.materials = materials.filter((material) => (material.active && material.unit === 'T') || current.includes(material.id));
        const short = (time) => (time || '00:00').slice(0, 5);
        this.form = {
          ...data,
          time: short(data.time),
          time_download: short(data.time_download),
          charge: pickDetails(chargeDetails, data),
          discharge: pickDetails(dischargeDetails, data),
        };
        this.formError = '';
        this.dialog = true;
      } catch (error) {
        this.error = errorText(error, 'No se pudo abrir la producción.');
      }
    },
    payload() {
      const { charge, discharge, ...form } = this.form;
      return { ...form, ...pickDetails(chargeDetails, charge), ...pickDetails(dischargeDetails, discharge) };
    },
    async save() {
      if (this.saving) return;
      this.saving = true;
      this.formError = '';
      try {
        const { data } = await productionApi.update(this.payload());
        this.dialog = false;
        showNotifications(data.message, true, 'top-right', 4000);
        await this.load();
      } catch (error) {
        this.formError = errorText(error, 'No se pudo guardar.');
      }
      this.saving = false;
    },
    remove(row) {
      const open = row.finalized ? '' : ' El horno quedará vacío.';
      this.$q.dialog({
        title: 'Borrar producción',
        message: `Se borrará el cargue de ${row.oven_name} (${row.batterie_name}, ${row.yard_name}) del ${this.moment(row.date, row.time)}, con sus movimientos de inventario y sus temperaturas.${open} No se puede deshacer.`,
        cancel: { label: 'Cancelar', flat: true, noCaps: true },
        ok: { label: 'Borrar', color: 'negative', noCaps: true },
      }).onOk(async () => {
        try {
          const { data } = await productionApi.delete(row.id);
          showNotifications(data.message, true, 'top-right', 4000);
          await this.load();
        } catch (error) {
          this.error = errorText(error, 'No se pudo borrar.');
        }
      });
    },
  },
};
</script>

<style scoped>
.production-dialog { width: 640px; max-width: 95vw; }
</style>
