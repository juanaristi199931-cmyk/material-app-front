<template>
  <div class="q-pa-md">
    <div class="row items-center q-col-gutter-sm q-mb-sm">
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
      <q-tabs v-model="tab" dense no-caps align="left" active-color="primary" class="col">
        <q-tab v-if="settings.ovens" name="ovens" label="Hornos" />
        <q-tab v-if="settings.flues" name="flues" label="Ductos y chimeneas" />
      </q-tabs>
      <div class="col-auto">
        <q-btn flat dense round icon="refresh" aria-label="Actualizar" :loading="loading" @click="load(true)" />
      </div>
    </div>

    <q-banner v-if="error" dense rounded class="bg-red-1 text-red-10 q-mb-md" role="alert">{{ error }}</q-banner>

    <div v-if="!loading && !error && yard && !settings.ovens && !settings.flues" class="text-grey-8 q-pa-md">
      Esta planta no toma temperaturas. Se activan en Configuración > Plantas y Hornos.
    </div>

    <div v-if="(tab === 'ovens' || tab === 'flues') && can('register')" class="row items-start q-col-gutter-sm q-mb-sm take">
      <q-input class="col-6 col-sm-auto" v-model="date" type="date" outlined dense stack-label label="Fecha de la toma" @input="ownTime = true" />
      <q-input class="col-6 col-sm-auto" v-model="time" type="time" outlined dense stack-label label="Hora" @input="ownTime = true" />
      <div v-if="ownTime" class="col-auto">
        <q-btn flat no-caps color="primary" label="Usar hora actual" @click="useNow" />
      </div>
    </div>

    <template v-if="tab === 'ovens'">
      <div v-if="!loading && !cooking.length" class="text-grey-8 q-pa-lg text-center">No hay hornos en cocción en este patio.</div>
      <q-form v-else :key="`ovens-${formKey}`" @submit="saveOvens">
        <q-card v-for="group in cooking" :key="group.name" flat bordered class="q-mb-md">
          <q-card-section class="q-py-sm">
            <span class="text-subtitle1 text-weight-bold">{{ group.name }}</span>
            <span v-if="group.min && group.max" class="text-caption text-grey-8 q-ml-sm">Referencia de cúpula: {{ group.min }} a {{ group.max }} °C</span>
          </q-card-section>
          <div v-for="oven in group.ovens" :key="oven.id" class="reading">
            <div class="reading__name">
              <b>{{ oven.name }}</b>
              <div class="text-caption" :class="hoursAt(oven) < 0 ? 'text-negative' : 'text-grey-8'">{{ hoursText(oven) }}</div>
            </div>
            <div class="reading__past">
              <q-chip
                v-for="item in oven.cycle.readings"
                :key="item.id"
                dense
                square
                :color="item.alert ? 'red-10' : undefined"
                :text-color="item.alert ? 'white' : undefined"
                :removable="can('delete')"
                :title="pastTitle(item)"
                @remove="removeReading('oven', item, `${oven.name}, ${item.temperature} °C`)"
              >
                {{ item.point || Math.round(item.hours) }} h: <b class="q-ml-xs">{{ item.temperature }}°</b>
              </q-chip>
              <span v-if="!oven.cycle.readings.length" class="text-caption text-grey-8">Sin tomas</span>
            </div>
            <template v-if="can('register')">
              <q-select
                class="reading__point"
                :value="pointOf(oven)"
                :options="pointOptions(oven)"
                emit-value
                map-options
                outlined
                dense
                label="Toma"
                @input="(value) => $set(rowOf(oven), 'point', value)"
              />
              <q-input
                class="reading__value"
                v-model.number="rowOf(oven).temperature"
                type="number"
                inputmode="decimal"
                step="0.1"
                outlined
                dense
                hide-bottom-space
                label="°C"
                :rules="[valid]"
              />
              <q-input class="reading__note" v-model="rowOf(oven).observation" maxlength="200" outlined dense label="Observación" />
            </template>
          </div>
        </q-card>
        <div v-if="can('register')" class="save-bar">
          <span class="col">{{ ovenItems.length }} de {{ cookingCount }} con temperatura</span>
          <q-btn unelevated no-caps type="submit" color="primary" icon="save" label="Guardar temperaturas" :disable="!ovenItems.length" :loading="saving" />
        </div>
      </q-form>
    </template>

    <template v-if="tab === 'flues'">
      <div v-if="!loading && !activeFlues.length" class="text-grey-8 q-pa-lg text-center">Este patio no tiene chimeneas ni ductos activos.</div>
      <q-form v-else :key="`flues-${formKey}`" @submit="saveFlues">
        <q-card flat bordered class="q-mb-md">
          <div v-for="flue in activeFlues" :key="flue.id" class="reading">
            <div class="reading__name reading__name--wide">
              <b>{{ flue.name }}</b>
              <div class="text-caption text-grey-8">{{ flueText(flue) }}</div>
            </div>
            <div class="reading__past">
              <template v-if="lastOf(flue)">
                <q-chip v-for="part in partsOf(lastOf(flue))" :key="part.label" dense square :color="outOf(flue, part.value) ? 'red-10' : 'green-1'" :text-color="outOf(flue, part.value) ? 'white' : 'green-10'">
                  {{ part.label }}: <b class="q-ml-xs">{{ part.value }}°</b>
                </q-chip>
                <div class="text-caption text-grey-8">Última: {{ dateText(lastOf(flue).measured_at) }}</div>
              </template>
              <span v-else class="text-caption text-grey-8">Sin tomas en 30 días</span>
            </div>
            <template v-if="can('register')">
              <q-input
                v-for="part in parts"
                :key="part.key"
                class="reading__value"
                v-model.number="flueRow(flue)[part.key]"
                type="number"
                inputmode="decimal"
                step="0.1"
                outlined
                dense
                hide-bottom-space
                :label="`${part.label} °C`"
                :rules="[valid]"
              />
              <q-input class="reading__note" v-model="flueRow(flue).observation" maxlength="200" outlined dense label="Observación" />
            </template>
          </div>
        </q-card>
        <div v-if="can('register')" class="save-bar">
          <span class="col">{{ flueItems.length }} de {{ activeFlues.length }} con temperatura</span>
          <q-btn unelevated no-caps type="submit" color="primary" icon="save" label="Guardar temperaturas" :disable="!flueItems.length" :loading="saving" />
        </div>
      </q-form>

      <q-card v-if="history.length" flat bordered class="q-mt-md">
        <q-card-section class="q-py-sm text-subtitle1 text-weight-bold">Últimos 30 días</q-card-section>
        <q-list separator>
          <q-item v-for="item in history" :key="item.id">
            <q-item-section>
              <q-item-label><b>{{ flueName(item.flue) }}</b> · {{ dateText(item.measured_at) }}</q-item-label>
              <q-item-label caption>{{ item.user }}<span v-if="item.observation"> · {{ item.observation }}</span></q-item-label>
            </q-item-section>
            <q-item-section side class="text-body2">
              <div>
                <span v-for="part in partsOf(item)" :key="part.label" class="q-ml-sm" :class="outOf(flueById(item.flue), part.value) ? 'text-red-10 text-weight-bold' : 'text-grey-9'">
                  {{ part.label }} {{ part.value }}°{{ outOf(flueById(item.flue), part.value) ? ' (fuera de rango)' : '' }}
                </span>
              </div>
            </q-item-section>
            <q-item-section v-if="can('delete')" side>
              <q-btn flat dense round icon="delete" aria-label="Borrar toma" @click="removeReading('flue', item, `${flueName(item.flue)}, ${dateText(item.measured_at)}`)" />
            </q-item-section>
          </q-item>
        </q-list>
      </q-card>
    </template>
  </div>
</template>

<script>
import ovenTemperatureApi from '../../api/ovenTemperature/ovenTemperatureApi';
import { showNotifications } from '../../helpers/showNotifications';
import { havePermission } from '../../helpers/havePermission';
import { toMs, errorText } from '../../helpers/ovens';

const HOUR = 3600000;
const YARD_KEY = 'ovenMapYardMC';
const isNumber = (value) => typeof value === 'number' && !Number.isNaN(value);

export default {
  name: 'OvenTemperature',
  data() {
    return {
      tab: null,
      yards: [],
      yard: null,
      settings: { ovens: false, flues: false, points: [] },
      ovens: [],
      flues: [],
      history: [],
      formKey: 0, // al guardar se redibujan los campos, para que queden vacíos
      ovenRows: {},
      flueRows: {},
      parts: [{ key: 'start', label: 'Inicio' }, { key: 'middle', label: 'Medio' }, { key: 'end', label: 'Fin' }],
      date: '',
      time: '',
      ownTime: false,
      clockOffset: 0,
      loading: true,
      saving: false,
      error: '',
    };
  },
  computed: {
    cookingOvens() {
      return this.ovens.filter((oven) => oven.cycle);
    },
    cookingCount() {
      return this.cookingOvens.length;
    },
    cooking() {
      const groups = {};
      this.cookingOvens.forEach((oven) => {
        if (!groups[oven.batterie]) {
          groups[oven.batterie] = {
            name: oven.batterie, min: oven.temp_min, max: oven.temp_max, ovens: [],
          };
        }
        groups[oven.batterie].ovens.push(oven);
      });
      return Object.values(groups);
    },
    activeFlues() {
      return this.flues.filter(({ active }) => active);
    },
    ovenItems() {
      return this.cookingOvens
        .filter(({ id }) => this.ovenRows[id] && isNumber(this.ovenRows[id].temperature))
        .map((oven) => ({
          oven: oven.id,
          point: this.pointOf(oven),
          temperature: this.ovenRows[oven.id].temperature,
          observation: this.ovenRows[oven.id].observation,
        }));
    },
    flueItems() {
      return this.activeFlues
        .filter(({ id }) => this.flueRows[id] && this.parts.some(({ key }) => isNumber(this.flueRows[id][key])))
        .map(({ id }) => {
          const row = this.flueRows[id];
          const item = { flue: id, observation: row.observation };
          this.parts.forEach(({ key }) => { item[key] = isNumber(row[key]) ? row[key] : null; });
          return item;
        });
    },
  },
  async mounted() {
    this.yard = Number(localStorage.getItem(YARD_KEY)) || null;
    await this.load(true);
    this.timer = setInterval(() => { if (!this.ownTime && !this.saving) this.useNow(); }, 30000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    can(action) {
      return havePermission(`ovenTemperature.${action}`);
    },
    valid(value) {
      return !isNumber(value) || (value >= 20 && value <= 1600) || 'Entre 20 y 1600';
    },
    async load(visible) {
      this.loading = visible;
      try {
        const { data: { data } } = await ovenTemperatureApi.list(this.yard);
        this.clockOffset = toMs(...data.now.split(' ')) - Date.now();
        if (!this.ownTime) this.useNow();
        this.keepRows(data);
        ['settings', 'yards', 'yard', 'ovens', 'flues', 'history'].forEach((key) => { this[key] = data[key]; });
        this.pickTab();
        this.error = '';
      } catch (error) {
        this.error = errorText(error, 'No se pudieron cargar las temperaturas.');
      }
      this.loading = false;
    },
    // Solo quedan las pestañas de lo que toma la planta.
    pickTab() {
      const tabs = [this.settings.ovens && 'ovens', this.settings.flues && 'flues'].filter(Boolean);
      if (!tabs.includes(this.tab)) this.tab = tabs[0] || null;
    },
    async changeYard(yard) {
      localStorage.setItem(YARD_KEY, yard);
      this.yard = yard;
      this.ovenRows = {};
      this.flueRows = {};
      this.ovens = [];
      this.flues = [];
      this.history = [];
      await this.load(true);
    },
    useNow() {
      const [date, time] = new Date(Date.now() + this.clockOffset).toISOString().split('T');
      this.date = date;
      this.time = time.slice(0, 5);
      this.ownTime = false;
    },
    rowOf(oven) {
      return this.ovenRows[oven.id];
    },
    flueRow(flue) {
      return this.flueRows[flue.id];
    },
    hoursAt(oven) {
      if (!this.date || !this.time) return 0;
      return (toMs(this.date, `${this.time}:59`) - toMs(oven.cycle.date, oven.cycle.time)) / HOUR;
    },
    hoursText(oven) {
      const hours = this.hoursAt(oven);
      return hours < 0 ? 'cargado después' : `${Math.floor(hours)} h de cocción`;
    },
    // Propone la toma de control más cercana si la hora real se aparta máximo 20 % (o 1 hora).
    pointOf(oven) {
      const row = this.ovenRows[oven.id];
      if (row && row.point !== undefined) return row.point;
      const hours = this.hoursAt(oven);
      const point = this.pendingPoints(oven).find((p) => Math.abs(p - hours) <= Math.max(1, p * 0.2));
      return point || null;
    },
    pendingPoints(oven) {
      return this.settings.points.filter((point) => !oven.cycle.readings.some((item) => item.point === point));
    },
    pointOptions(oven) {
      return [...this.pendingPoints(oven).map((value) => ({ value, label: `${value} h` })), { value: null, label: 'Otra' }];
    },
    pastTitle(item) {
      return [item.alert && 'Fuera de rango', this.dateText(item.measured_at), item.user, item.observation].filter(Boolean).join(' · ');
    },
    dateText(value) {
      const [date, time] = value.split(' ');
      return `${date.split('-').reverse().join('/')} ${time.slice(0, 5)}`;
    },
    flueById(id) {
      return this.flues.find((flue) => flue.id === id);
    },
    flueName(id) {
      return (this.flueById(id) || {}).name || '';
    },
    ovensOf(flue) {
      return this.ovens.filter((oven) => oven.flue === flue.id);
    },
    flueText(flue) {
      const range = `${flue.temp_min} a ${flue.temp_max} °C`;
      if (flue.type === 'C') return `Chimenea · ${range}`;
      return ['Ducto', flue.chimney && `llega a ${this.flueName(flue.chimney)}`, `${this.ovensOf(flue).length} hornos`, range].filter(Boolean).join(' · ');
    },
    lastOf(flue) {
      return this.history.find((item) => item.flue === flue.id);
    },
    partsOf(item) {
      return this.parts.map(({ label }, index) => ({ label, value: item.values[index] })).filter(({ value }) => value !== null);
    },
    outOf(flue, value) {
      return Boolean(flue) && (value < flue.temp_min || value > flue.temp_max);
    },
    async send(request, done) {
      if (this.saving) return;
      this.saving = true;
      try {
        const { data } = await request();
        done();
        showNotifications(data.message, true, 'top-right', 4000);
        await this.load(false);
      } catch (error) {
        const text = errorText(error, 'No se pudo guardar.');
        // Se actualiza la lista sin perder lo digitado.
        await this.load(false);
        this.error = text;
        window.scrollTo(0, 0);
      }
      this.saving = false;
    },
    saveOvens() {
      const { date, time, ovenItems: items } = this;
      return this.send(() => ovenTemperatureApi.saveOvens({ date, time, items }), () => { this.ovenRows = {}; this.clearForm(); });
    },
    saveFlues() {
      const { date, time, flueItems: items } = this;
      return this.send(() => ovenTemperatureApi.saveFlues({ date, time, items }), () => { this.flueRows = {}; this.clearForm(); });
    },
    clearForm() {
      this.keepRows(this);
      this.useNow();
      this.formKey += 1;
    },
    // Los formularios necesitan una fila por horno y por ducto aunque esté vacía.
    keepRows({ ovens, flues }) {
      ovens.forEach(({ id }) => { if (!this.ovenRows[id]) this.$set(this.ovenRows, id, { temperature: null, observation: '' }); });
      flues.forEach(({ id }) => {
        if (!this.flueRows[id]) {
          this.$set(this.flueRows, id, {
            start: null, middle: null, end: null, observation: '',
          });
        }
      });
    },
    confirm(message, action) {
      this.$q.dialog({
        title: 'Borrar', message, cancel: { label: 'Cancelar', flat: true, noCaps: true }, ok: { label: 'Borrar', color: 'negative', noCaps: true },
      }).onOk(action);
    },
    removeReading(type, item, text) {
      this.confirm(`Se borrará la temperatura: ${text}.`, () => this.send(() => ovenTemperatureApi.deleteReading(type, item.id), () => {}));
    },
  },
};
</script>

<style scoped>
/* Sin flechitas: un clic accidental cambiaba la temperatura digitada. */
.reading__value >>> input[type=number] { -moz-appearance: textfield; }
.reading__value >>> input::-webkit-outer-spin-button,
.reading__value >>> input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.reading { display: flex; align-items: center; gap: 8px; padding: 8px 16px; border-top: 1px solid #e0e0e0; }
.reading__name { width: 110px; flex: none; }
.reading__name--wide { width: 200px; }
.reading__past { flex: 1; min-width: 90px; }
.reading__point { width: 96px; flex: none; }
.reading__value { width: 104px; flex: none; }
.reading__note { width: 160px; flex: none; }
.save-bar {
  position: sticky; bottom: 8px; z-index: 5; display: flex; align-items: center; gap: 12px; padding: 12px 16px;
  background: #fff; border: 1px solid #bdbdbd; border-radius: 8px; box-shadow: 0 4px 16px rgba(0, 0, 0, .2);
}
@media (max-width: 1100px) {
  .reading { flex-wrap: wrap; }
  .reading__name, .reading__name--wide { width: auto; flex: 1 1 40%; }
  .reading__past { flex: 1 1 50%; }
  .reading__value, .reading__point { flex: 1 1 90px; width: auto; }
  .reading__note { flex: 1 1 150px; width: auto; }
}
</style>
