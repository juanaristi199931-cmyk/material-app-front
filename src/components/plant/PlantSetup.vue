<template>
  <div class="q-pa-md">
    <div class="row items-center q-col-gutter-sm q-mb-md">
      <div v-if="yards.length > 1" class="col-12 col-sm-4">
        <q-select
          :value="yard"
          :options="yards"
          option-value="id"
          option-label="name"
          emit-value
          map-options
          outlined
          dense
          label="Planta"
          :disable="saving"
          @input="changeYard"
        />
      </div>
      <div v-else-if="yards.length" class="col-12 col-sm-auto q-pr-md">
        <div class="text-caption text-grey-8">Planta</div>
        <div class="text-subtitle1 text-weight-medium">{{ yards[0].name }}</div>
      </div>
      <div class="col-auto">
        <q-btn flat dense round icon="refresh" aria-label="Actualizar" :loading="loading" @click="load(true)" />
      </div>
      <q-tabs v-model="tab" dense no-caps align="left" active-color="primary" class="col-12">
        <q-tab name="ovens" label="Baterías y hornos" />
        <q-tab name="flues" label="Ductos y chimeneas" />
        <q-tab name="settings" label="Temperaturas" />
      </q-tabs>
    </div>

    <q-banner v-if="error" dense rounded class="bg-red-1 text-red-10 q-mb-md" role="alert">{{ error }}</q-banner>
    <div v-if="!loading && !error && !yard" class="text-grey-8 q-pa-lg text-center">No tiene plantas asignadas. Un patio se marca como planta en Patios y se asigna en Usuarios.</div>

    <template v-if="yard && tab === 'ovens'">
      <q-btn unelevated no-caps color="primary" icon="add" label="Agregar batería" class="q-mb-md" @click="openBatterie(null)" />
      <div v-if="!loading && !batteries.length" class="text-grey-8 q-pa-lg text-center">Esta planta aún no tiene baterías.</div>
      <q-card v-for="batterie in batteries" :key="batterie.id" flat bordered class="q-mb-md">
        <q-card-section class="row items-center q-py-sm">
          <div class="col-12 col-sm">
            <span class="text-subtitle1 text-weight-bold">{{ batterie.name }}</span>
            <q-badge v-if="!batterie.active" color="grey-7" class="q-ml-sm">Inactiva</q-badge>
            <div class="text-caption text-grey-8">{{ batterieText(batterie) }}</div>
          </div>
          <q-btn flat no-caps color="primary" icon="add" label="Hornos" @click="openOvens(batterie)" />
          <q-btn flat no-caps color="primary" icon="edit" label="Editar" @click="openBatterie(batterie)" />
        </q-card-section>
        <q-separator />
        <q-card-section class="q-py-sm">
          <q-chip v-for="oven in ovensIn(batterie)" :key="oven.id" clickable square :title="`Editar ${oven.name}`" @click="openOven(oven)">
            {{ oven.name }}<span v-if="ovenNote(oven)" class="text-caption q-ml-xs">· {{ ovenNote(oven) }}</span>
          </q-chip>
          <span v-if="!ovensIn(batterie).length" class="text-grey-8">Sin hornos.</span>
        </q-card-section>
      </q-card>
    </template>

    <template v-if="yard && tab === 'flues'">
      <q-btn unelevated no-caps color="primary" icon="add" label="Agregar ducto o chimenea" class="q-mb-md" @click="openFlue(null)" />
      <q-card flat bordered>
        <q-list separator>
          <q-item v-for="flue in flues" :key="flue.id" clickable @click="openFlue(flue)">
            <q-item-section>
              <q-item-label><b>{{ flue.name }}</b><q-badge v-if="!flue.active" color="grey-7" class="q-ml-sm">Inactivo</q-badge></q-item-label>
              <q-item-label caption>{{ flueText(flue) }}</q-item-label>
              <q-item-label v-if="ovensOf(flue).length" caption>{{ ovensOf(flue).map((o) => o.name).join(', ') }}</q-item-label>
            </q-item-section>
            <q-item-section side><q-icon name="edit" /></q-item-section>
          </q-item>
          <q-item v-if="!loading && !flues.length"><q-item-section class="text-grey-8">Aún no hay chimeneas ni ductos.</q-item-section></q-item>
        </q-list>
      </q-card>
    </template>

    <q-card v-if="yard && settings && tab === 'settings'" flat bordered>
      <q-form @submit="saveSettings">
        <q-card-section class="q-pb-none">
          <div class="text-subtitle1 text-weight-bold">Temperaturas de {{ yardName }}</div>
          <div class="text-caption text-grey-8">Solo cambia esta planta. Al desactivar una toma, lo registrado antes se conserva.</div>
        </q-card-section>
        <q-card-section>
          <div><q-toggle v-model="settings.ovens" label="Tomar temperaturas de hornos" /></div>
          <div><q-toggle v-model="settings.flues" label="Tomar temperaturas de ductos y chimeneas" /></div>
          <template v-if="settings.ovens">
            <div class="row q-col-gutter-md q-mt-xs">
              <q-input class="col-12 col-sm-6" v-model="settings.points" outlined dense label="Horas de toma" hint="Separadas por coma. Vacío: sin horas fijas" :rules="[validPoints]" />
              <q-input class="col-12 col-sm-6" v-model="settings.alertHours" type="number" min="0" step="1" outlined dense clearable label="Avisar fuera de rango desde (horas)" hint="Vacío: sin aviso" />
            </div>
            <div class="text-caption text-grey-8 q-mt-md">La temperatura mínima y la máxima se escriben en cada batería.</div>
          </template>
        </q-card-section>
        <q-card-actions class="q-pa-md q-pt-none">
          <q-btn unelevated no-caps type="submit" color="primary" label="Guardar" :loading="saving" />
        </q-card-actions>
      </q-form>
    </q-card>

    <q-dialog v-model="dialog" :persistent="saving">
      <q-card class="plant-dialog">
        <q-form :key="formKey" @submit="submit">
          <q-card-section class="text-h6">{{ title }}</q-card-section>
          <q-card-section class="row q-col-gutter-sm q-pt-none">
            <template v-if="kind === 'batterie'">
              <q-input class="col-12" v-model="form.name" maxlength="30" outlined dense label="Nombre" :rules="[filled]" />
              <q-input class="col-6" v-model="form.capacity" type="number" step="0.01" outlined dense label="Toneladas por horno" :rules="[positive]" />
              <q-input class="col-6" v-model="form.performance" type="number" step="0.01" outlined dense label="Rendimiento esperado %" :rules="[percent]" />
              <q-input class="col-12 q-mb-md" v-model="form.cycle_hours" type="number" step="1" min="1" outlined dense label="Horas de cocción (opcional)" />
              <q-input class="col-6" v-model="form.temp_min" type="number" step="1" outlined dense label="Mínima °C (opcional)" :rules="[temperature]" />
              <q-input class="col-6" v-model="form.temp_max" type="number" step="1" outlined dense label="Máxima °C (opcional)" :rules="[temperature]" />
              <q-input class="col-12" v-model="form.description" maxlength="150" outlined dense label="Descripción (opcional)" />
              <q-toggle class="col-12" v-model="form.active" :true-value="1" :false-value="0" label="Activa" />
            </template>
            <template v-if="kind === 'ovens'">
              <q-input class="col-12" v-model="form.prefix" maxlength="25" outlined dense label="Nombre antes del número" hint="Por ejemplo: H o HORNO" />
              <q-input class="col-6 q-mt-md" v-model="form.from" type="number" step="1" min="1" outlined dense label="Desde" :rules="[positive]" />
              <q-input class="col-6 q-mt-md" v-model="form.to" type="number" step="1" min="1" outlined dense label="Hasta" :rules="[lastNumber]" />
              <q-select class="col-12" v-model="form.flue" :options="ducts" option-value="id" option-label="name" emit-value map-options clearable outlined dense label="Ducto (opcional)" />
              <div class="col-12 text-grey-8">{{ newOvensText }}</div>
            </template>
            <template v-if="kind === 'oven'">
              <q-input class="col-12" v-model="form.name" maxlength="30" outlined dense label="Nombre" :rules="[filled]" />
              <q-input class="col-12" v-model="form.performance" type="number" step="0.01" outlined dense label="Rendimiento esperado %" :rules="[percent]" />
              <q-select class="col-12" v-model="form.flue" :options="ducts" option-value="id" option-label="name" emit-value map-options clearable outlined dense label="Ducto (opcional)" />
              <div class="col-12 text-caption text-grey-8">El estado (disponible, mantenimiento o inactivo) se cambia en el Mapa de Hornos.</div>
            </template>
            <template v-if="kind === 'flue'">
              <q-btn-toggle class="col-12 q-mb-sm" v-model="form.type" no-caps unelevated toggle-color="primary" color="grey-3" text-color="grey-9" :options="[{ label: 'Ducto', value: 'D' }, { label: 'Chimenea', value: 'C' }]" />
              <q-input class="col-12" v-model="form.name" maxlength="100" outlined dense label="Nombre" :rules="[filled]" />
              <q-input class="col-6" v-model="form.temp_min" type="number" step="1" outlined dense label="Mínima °C" :rules="[filled, temperature]" />
              <q-input class="col-6" v-model="form.temp_max" type="number" step="1" outlined dense label="Máxima °C" :rules="[filled, temperature]" />
              <template v-if="form.type === 'D'">
                <q-select class="col-12 q-mb-md" v-model="form.chimney" :options="chimneys" option-value="id" option-label="name" emit-value map-options clearable outlined dense label="Chimenea a la que llega" />
                <q-select class="col-12" v-model="form.ovens" :options="ovenOptions" emit-value map-options multiple use-chips outlined dense label="Hornos conectados" />
              </template>
              <q-toggle class="col-12" v-model="form.active" :true-value="1" :false-value="0" label="Activo" />
            </template>
          </q-card-section>
          <q-card-section v-if="formError" class="q-pt-none text-negative" role="alert">{{ formError }}</q-card-section>
          <q-card-actions class="q-pa-md">
            <q-btn v-if="form.id" flat no-caps color="negative" label="Borrar" :disable="saving" @click="remove" />
            <q-space />
            <q-btn flat no-caps label="Cancelar" :disable="saving" v-close-popup />
            <q-btn unelevated no-caps type="submit" color="primary" label="Guardar" :loading="saving" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script>
import plantApi from '../../api/plant/plantApi';
import { showNotifications } from '../../helpers/showNotifications';
import { errorText } from '../../helpers/ovens';

const YARD_KEY = 'ovenMapYardMC';
const KINDS = {
  batterie: { label: 'batería', save: 'saveBatterie', remove: 'deleteBatterie' },
  ovens: { label: 'hornos', save: 'createOvens' },
  oven: { label: 'horno', save: 'saveOven', remove: 'deleteOven' },
  flue: { label: 'ducto o chimenea', save: 'saveFlue', remove: 'deleteFlue' },
};
const empty = (value) => value === null || value === undefined || value === '';
const number = (value) => (empty(value) ? null : Number(value));

export default {
  name: 'PlantSetup',
  data() {
    return {
      tab: 'ovens',
      yards: [],
      yard: null,
      batteries: [],
      ovens: [],
      flues: [],
      settings: null,
      dialog: false,
      kind: null,
      form: {},
      formKey: 0,
      formError: '',
      error: '',
      loading: true,
      saving: false,
    };
  },
  computed: {
    yardName() {
      return (this.yards.find(({ id }) => id === this.yard) || {}).name || '';
    },
    title() {
      if (!this.kind) return '';
      if (this.kind === 'ovens') return `Agregar hornos a ${this.form.batterieName}`;
      return `${this.form.id ? 'Editar' : 'Agregar'} ${KINDS[this.kind].label}`;
    },
    ducts() {
      return this.flues.filter(({ type }) => type === 'D');
    },
    chimneys() {
      return this.flues.filter(({ type, id }) => type === 'C' && id !== this.form.id);
    },
    ovenOptions() {
      return this.ovens.map((oven) => {
        const other = oven.flue && oven.flue !== this.form.id ? ` (hoy en ${this.flueName(oven.flue)})` : '';
        return { value: oven.id, label: `${oven.name}${other}` };
      });
    },
    newOvens() {
      const from = Number(this.form.from);
      const count = Number(this.form.to) - from + 1;
      if (!Number.isInteger(from) || !Number.isInteger(count) || from < 1 || count < 1 || count > 100) return [];
      const prefix = this.form.prefix || '';
      return Array.from({ length: count }, (_, index) => `${prefix}${from + index}`.trim());
    },
    newOvensText() {
      const { newOvens: names } = this;
      if (!names.length) return '';
      return names.length === 1 ? `Se agregará ${names[0]}.` : `Se agregarán ${names.length} hornos: de ${names[0]} a ${names[names.length - 1]}.`;
    },
  },
  mounted() {
    this.yard = Number(localStorage.getItem(YARD_KEY)) || null;
    this.load(true);
  },
  methods: {
    filled: (value) => (!empty(value) && String(value).trim() !== '') || 'Falta este dato',
    positive: (value) => Number(value) > 0 || 'Debe ser mayor que cero',
    percent: (value) => (Number(value) > 0 && Number(value) <= 100) || 'Entre 0 y 100',
    temperature: (value) => empty(value) || (Number(value) >= 20 && Number(value) <= 1600) || 'Entre 20 y 1600',
    lastNumber() {
      return this.newOvens.length > 0 || 'Máximo 100, de menor a mayor';
    },
    async load(visible) {
      this.loading = visible;
      try {
        const { data: { data } } = await plantApi.list(this.yard);
        ['yards', 'yard', 'batteries', 'ovens', 'flues'].forEach((key) => { this[key] = data[key]; });
        const { points, alert_hours: alertHours, ...rest } = data.settings;
        this.settings = { ...rest, points: points.join(', '), alertHours };
        this.error = '';
      } catch (error) {
        this.error = errorText(error, 'No se pudo cargar la planta.');
      }
      this.loading = false;
    },
    changeYard(yard) {
      localStorage.setItem(YARD_KEY, yard);
      this.yard = yard;
      return this.load(true);
    },
    batterieText(batterie) {
      return [
        `${this.ovensIn(batterie).length} hornos`,
        `${batterie.capacity} t`,
        `${batterie.performance} %`,
        batterie.cycle_hours && `${batterie.cycle_hours} h`,
        batterie.temp_min && `${batterie.temp_min} a ${batterie.temp_max} °C`,
        batterie.description,
      ].filter(Boolean).join(' · ');
    },
    ovensIn(batterie) {
      return this.ovens.filter((oven) => oven.batterie === batterie.id);
    },
    ovenNote(oven) {
      if (oven.load) return 'cargado';
      return { 0: 'inactivo', 2: 'mantenimiento' }[oven.active] || '';
    },
    flueName(id) {
      return (this.flues.find((flue) => flue.id === id) || {}).name || '';
    },
    ovensOf(flue) {
      return this.ovens.filter((oven) => oven.flue === flue.id);
    },
    flueText(flue) {
      const range = `${flue.temp_min} a ${flue.temp_max} °C`;
      if (flue.type === 'C') return `Chimenea · ${range}`;
      return ['Ducto', flue.chimney && `llega a ${this.flueName(flue.chimney)}`, `${this.ovensOf(flue).length} hornos`, range].filter(Boolean).join(' · ');
    },
    open(kind, form) {
      this.kind = kind;
      this.form = form;
      this.formError = '';
      this.formKey += 1;
      this.dialog = true;
    },
    openBatterie(batterie) {
      this.open('batterie', batterie ? { ...batterie } : {
        name: '', description: '', capacity: null, performance: null, cycle_hours: null, temp_min: null, temp_max: null, active: 1,
      });
    },
    // Propone seguir la numeración: la de la batería o, si ese número ya está en otra, la de la planta.
    openOvens(batterie) {
      const last = this.ovensIn(batterie).map(({ name }) => /^(.*?)(\d+)$/.exec(name)).filter(Boolean).pop();
      const prefix = last ? last[1] : 'H-';
      const used = this.ovens.filter(({ name }) => name.startsWith(prefix)).map(({ name }) => Number(name.slice(prefix.length))).filter(Boolean);
      let next = last ? Number(last[2]) + 1 : 1;
      if (used.includes(next)) next = Math.max(...used) + 1;
      this.open('ovens', {
        batterie: batterie.id, batterieName: batterie.name, prefix, from: next, to: next, flue: null,
      });
    },
    openOven(oven) {
      this.open('oven', { ...oven });
    },
    openFlue(flue) {
      this.open('flue', flue ? { ...flue, ovens: this.ovensOf(flue).map(({ id }) => id) } : {
        type: 'D', name: '', chimney: null, temp_min: 850, temp_max: 1150, active: 1, ovens: [],
      });
    },
    payload() {
      const { form } = this;
      if (this.kind === 'ovens') return { batterie: form.batterie, names: this.newOvens, flue: form.flue };
      const data = { ...form, yard: this.yard };
      ['capacity', 'performance', 'cycle_hours', 'temp_min', 'temp_max'].forEach((key) => { if (key in data) data[key] = number(data[key]); });
      return data;
    },
    async send(request) {
      if (this.saving) return;
      this.saving = true;
      this.formError = '';
      try {
        const { data } = await request();
        this.dialog = false;
        showNotifications(data.message, true, 'top-right', 4000);
        await this.load(false);
      } catch (error) {
        const text = errorText(error, 'No se pudo guardar.');
        if (this.dialog) this.formError = text;
        else this.error = text;
      }
      this.saving = false;
    },
    submit() {
      return this.send(() => plantApi[KINDS[this.kind].save](this.payload()));
    },
    remove() {
      this.$q.dialog({
        title: 'Borrar',
        message: `Se borrará ${this.form.name}.`,
        cancel: { label: 'Cancelar', flat: true, noCaps: true },
        ok: { label: 'Borrar', color: 'negative', noCaps: true },
      }).onOk(() => this.send(() => plantApi[KINDS[this.kind].remove](this.form.id)));
    },
    pointList() {
      return (this.settings.points || '').split(',').map((part) => part.trim()).filter(Boolean).map(Number);
    },
    validPoints() {
      const list = this.pointList();
      return (list.every((point) => Number.isInteger(point) && point > 0 && point <= 500) && new Set(list).size === list.length) || 'Use horas enteras y sin repetir, por ejemplo: 2, 5, 11';
    },
    saveSettings() {
      const { ovens, flues, alertHours } = this.settings;
      return this.send(() => plantApi.saveSettings({
        yard: this.yard, ovens, flues, points: this.pointList(), alert_hours: number(alertHours),
      }));
    },
  },
};
</script>

<style scoped>
/* Sin flechitas: un clic accidental cambiaba el número digitado. */
.plant-dialog >>> input[type=number] { -moz-appearance: textfield; }
.plant-dialog >>> input::-webkit-outer-spin-button,
.plant-dialog >>> input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.plant-dialog { width: 480px; max-width: 95vw; }
</style>
