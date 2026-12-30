<template>
  <div class="q-pa-md oven-map">
    <div class="row items-center q-col-gutter-sm q-mb-md">
      <div class="col-12 col-sm-4" v-if="yards.length > 1">
        <q-select
          v-model="yard"
          :options="yards"
          option-value="id"
          option-label="name"
          emit-value
          map-options
          outlined
          dense
          label="Planta"
          @input="changeYard"
        />
      </div>
      <div v-else-if="yards.length" class="col-12 col-sm-auto q-pr-md">
        <div class="text-caption text-grey-8">Planta</div>
        <div class="text-subtitle1 text-weight-medium">{{ yards[0].name }}</div>
      </div>
      <div class="col-12 col-sm">
        <q-chip
          v-for="item in summary"
          :key="item.state"
          clickable
          :outline="filter !== item.state"
          :color="item.color"
          :text-color="filter === item.state ? 'white' : undefined"
          :icon="item.icon"
          :aria-pressed="String(filter === item.state)"
          @click="filter = filter === item.state ? null : item.state"
        >
          {{ item.label }}: {{ item.count }}
        </q-chip>
      </div>
      <div class="col-auto">
        <q-btn flat dense round icon="refresh" aria-label="Actualizar" :loading="loading" @click="load(true)" />
      </div>
    </div>

    <q-banner v-if="error" dense rounded class="bg-red-1 text-red-10 q-mb-md" role="alert">
      {{ error }}
    </q-banner>

    <div v-if="!loading && !error && !visibleBatteries.length" class="text-grey-8 q-pa-lg text-center">
      {{ filter ? 'No hay hornos en ese estado.' : 'Este patio no tiene baterías con hornos.' }}
    </div>

    <q-card v-for="batterie in visibleBatteries" :key="batterie.id" flat bordered class="q-mb-md">
      <q-card-section class="row items-center q-py-sm">
        <div class="col">
          <div class="text-subtitle1 text-weight-bold">{{ batterie.name }}</div>
          <div class="text-caption text-grey-8">
            {{ batterie.ovens.length }} hornos · {{ batterie.capacity }} t · {{ batterie.performance }} %
            <span v-if="batterie.cycle_hours">· {{ batterie.cycle_hours }} h</span>
          </div>
        </div>
        <q-btn
          v-if="mode && selectable(batterie).length"
          flat
          dense
          no-caps
          color="primary"
          :label="allSelected(batterie) ? 'Quitar todos' : 'Escoger todos'"
          @click="toggleAll(batterie)"
        />
      </q-card-section>
      <q-separator />
      <q-card-section class="oven-grid">
        <button
          v-for="oven in batterie.ovens"
          :key="oven.id"
          type="button"
          class="oven"
          :class="[`oven--${oven.state}`, { 'oven--selected': isSelected(oven) }]"
          :disabled="!canSelect(oven)"
          :aria-pressed="String(isSelected(oven))"
          @click="toggle(oven)"
        >
          <q-icon v-if="isSelected(oven)" name="check_circle" class="oven__check" />
          <span class="oven__name">{{ oven.name }}</span>
          <span class="oven__state">{{ states[oven.state].tile }}</span>
          <span class="oven__detail">{{ detail(oven) }}</span>
          <span v-if="oven.cycle && oven.cycle.alert" class="oven__alert">Fuera de rango</span>
        </button>
      </q-card-section>
    </q-card>

    <div v-if="selected.length" class="oven-bar">
      <div class="col">
        <b>{{ selected.length }}</b> {{ selected.length === 1 ? 'horno escogido' : 'hornos escogidos' }}
      </div>
      <q-btn flat no-caps color="grey-9" label="Limpiar" @click="selected = []" />
      <q-btn-dropdown v-if="mode !== 'discharge' && can('state')" flat no-caps color="primary" label="Cambiar estado" :loading="saving">
        <q-list>
          <q-item v-for="item in stateOptions" :key="item.value" clickable v-close-popup @click="changeState(item.value)">
            <q-item-section>{{ item.label }}</q-item-section>
          </q-item>
        </q-list>
      </q-btn-dropdown>
      <q-btn
        v-if="mode !== 'state' && can(mode)"
        unelevated
        no-caps
        color="primary"
        :icon="mode === 'charge' ? 'local_fire_department' : 'file_download'"
        :label="mode === 'charge' ? 'Cargar' : 'Descargar'"
        @click="openDialog"
      />
    </div>

    <q-dialog v-model="dialog" :persistent="saving">
      <q-card class="oven-dialog">
        <q-form @submit="submit">
          <q-card-section>
            <div class="text-h6">{{ mode === 'charge' ? 'Cargar' : 'Descargar' }} {{ selected.length === 1 ? '1 horno' : `${selected.length} hornos` }}</div>
            <div v-if="mode === 'charge'" class="text-grey-8">{{ selectedOvens.map((o) => o.name).join(', ') }}</div>
          </q-card-section>

          <q-card-section class="row q-col-gutter-sm q-pt-none">
            <div class="col-12 text-body2 text-grey-9">Ponga la fecha y la hora en que se hizo en campo. Sale la hora actual, pero la puede cambiar.</div>
            <q-input class="col-6" v-model="form.date" type="date" outlined dense stack-label :label="`Fecha del ${mode === 'charge' ? 'cargue' : 'descargue'}`" :rules="[required]" />
            <q-input class="col-6" v-model="form.time" type="time" outlined dense stack-label :label="`Hora del ${mode === 'charge' ? 'cargue' : 'descargue'}`" :rules="[required]" />
            <template v-if="mode === 'charge'">
              <q-input class="col-6" v-model.number="form.tons" type="number" step="0.01" min="0.01" outlined dense label="Toneladas por horno" :rules="[positive]" />
              <q-input class="col-6" v-model.number="form.hours" type="number" step="1" min="1" outlined dense label="Horas estimadas" :rules="[positive]" />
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
            </template>
          </q-card-section>

          <q-card-section v-if="mode === 'charge'" class="q-pt-none">
            <oven-details v-model="form.details" :fields="detailFields" :title="detailTitle" />
          </q-card-section>
          <q-card-section v-if="mode === 'discharge'" class="q-pt-none">
            <div v-for="oven in selectedOvens" :key="oven.id" class="row items-center q-col-gutter-sm">
              <div class="col">
                <div class="text-weight-medium">{{ oven.name }}</div>
                <div class="text-caption text-grey-8">Entraron {{ oven.cycle.tons }} t · {{ cookedText(oven) }}</div>
              </div>
              <q-input
                class="col-5"
                v-model.number="form.produced[oven.id]"
                type="number"
                step="0.01"
                min="0.01"
                outlined
                dense
                suffix="t"
                label="Coque que salió"
                :rules="[positive, (v) => v <= oven.cycle.tons || 'Más de lo que entró']"
              />
            </div>
            <oven-details v-model="form.details" :fields="detailFields" :title="detailTitle" />
          </q-card-section>

          <q-card-section class="q-pt-none">
            <div class="bg-grey-2 rounded-borders q-pa-sm">
              <span v-if="mode === 'charge'">Total por cargar: <b>{{ total }} t</b></span>
              <span v-else>Total producido: <b>{{ total }} t</b> · rendimiento <b>{{ performance }} %</b></span>
            </div>
            <div v-if="formError" class="text-negative q-mt-sm" role="alert">{{ formError }}</div>
          </q-card-section>

          <q-card-actions align="right" class="q-pa-md">
            <q-btn flat no-caps label="Cancelar" :disable="saving" v-close-popup />
            <q-btn unelevated no-caps type="submit" color="primary" :loading="saving" :label="mode === 'charge' ? 'Guardar cargue' : 'Guardar descargue'" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script>
import ovenMapApi from '../../api/ovenMap/ovenMapApi';
import { showNotifications } from '../../helpers/showNotifications';
import { havePermission } from '../../helpers/havePermission';
import { toMs, round, errorText } from '../../helpers/ovens';
import { chargeDetails, dischargeDetails, pickDetails } from '../../helpers/ovenDetails';
import OvenDetails from './OvenDetails.vue';

const HOUR = 3600000;
const LATE_HOURS = 12;
const YARD_KEY = 'ovenMapYardMC';
const MATERIALS_KEY = 'ovenMapMaterialsMC';
const STATES = {
  late: {
    label: 'Atrasados', tile: 'Atrasado', color: 'red-10', icon: 'warning',
  },
  ready: {
    label: 'Listos', tile: 'Listo', color: 'deep-orange-9', icon: 'notifications_active',
  },
  cooking: {
    label: 'En cocción', tile: 'En cocción', color: 'amber-10', icon: 'local_fire_department',
  },
  free: {
    label: 'Disponibles', tile: 'Disponible', color: 'green-9', icon: 'check',
  },
  maintenance: {
    label: 'Mantenimiento', tile: 'Mantenimiento', color: 'blue-grey-8', icon: 'build',
  },
  inactive: {
    label: 'Inactivos', tile: 'Inactivo', color: 'grey-7', icon: 'block',
  },
};

export default {
  name: 'OvenMap',
  components: { OvenDetails },
  data() {
    return {
      states: STATES,
      yards: [],
      batteries: [],
      materials: [],
      yard: null,
      filter: null,
      selected: [],
      dialog: false,
      form: { produced: {}, details: {} },
      formError: '',
      error: '',
      loading: true,
      saving: false,
      now: 0,
      clockOffset: 0,
      stateOptions: [
        { value: 1, label: 'Disponible' },
        { value: 2, label: 'Mantenimiento' },
        { value: 0, label: 'Inactivo' },
      ],
      materialFields: [
        { key: 'starting', label: 'Material que entra' },
        { key: 'medium', label: 'Material en proceso' },
        { key: 'finished', label: 'Material que sale' },
      ],
    };
  },
  computed: {
    yardBatteries() {
      return this.batteries
        .filter((batterie) => batterie.yard === this.yard && batterie.ovens.length)
        .map((batterie) => ({
          ...batterie,
          ovens: batterie.ovens.map((oven) => this.withState(oven, batterie)),
        }));
    },
    visibleBatteries() {
      if (!this.filter) return this.yardBatteries;
      return this.yardBatteries
        .map((batterie) => ({ ...batterie, ovens: batterie.ovens.filter((oven) => oven.state === this.filter) }))
        .filter((batterie) => batterie.ovens.length);
    },
    ovens() {
      return this.yardBatteries.reduce((all, batterie) => all.concat(batterie.ovens), []);
    },
    summary() {
      return Object.keys(STATES)
        .map((state) => ({ state, ...STATES[state], count: this.ovens.filter((oven) => oven.state === state).length }))
        .filter((item) => item.count || item.state === this.filter);
    },
    selectedOvens() {
      return this.ovens.filter((oven) => this.selected.includes(oven.id));
    },
    mode() {
      if (!this.selectedOvens.length) return null;
      return this.action(this.selectedOvens[0]);
    },
    detailFields() {
      return this.mode === 'charge' ? chargeDetails : dischargeDetails;
    },
    detailTitle() {
      const title = this.mode === 'charge' ? 'Detalle del cargue' : 'Apagado, apertura y deshorne';
      return this.selected.length > 1 ? `${title}, igual para los ${this.selected.length} hornos` : title;
    },
    total() {
      if (this.mode === 'charge') return round((this.form.tons || 0) * this.selected.length);
      return round(this.selectedOvens.reduce((sum, oven) => sum + (Number(this.form.produced[oven.id]) || 0), 0));
    },
    performance() {
      const charged = this.selectedOvens.reduce((sum, oven) => sum + (oven.cycle ? oven.cycle.tons : 0), 0);
      return charged ? round((this.total / charged) * 100) : 0;
    },
  },
  async mounted() {
    await this.load(true);
    this.timer = setInterval(() => {
      this.now = Date.now() + this.clockOffset;
      if (!this.dialog && !document.hidden) this.load(false);
    }, 60000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    required(value) {
      return (value !== null && value !== undefined && value !== '') || 'Falta este dato';
    },
    positive(value) {
      return Number(value) > 0 || 'Debe ser mayor que cero';
    },
    async load(visible) {
      this.loading = visible;
      try {
        const { data: { data } } = await ovenMapApi.list();
        this.clockOffset = toMs(...data.now.split(' ')) - Date.now();
        this.now = Date.now() + this.clockOffset;
        this.yards = data.yards;
        this.materials = data.materials;
        this.batteries = data.batteries;
        if (!this.yards.some(({ id }) => id === this.yard)) {
          const saved = Number(localStorage.getItem(YARD_KEY));
          const withOvens = this.yards.filter(({ id }) => this.batteries.some((b) => b.yard === id && b.ovens.length));
          const first = this.yards.find(({ id }) => id === saved) || withOvens[0] || this.yards[0];
          this.yard = first ? first.id : null;
        }
        // Si otra persona cargó o descargó un horno escogido, sale de la selección.
        const { mode } = this;
        this.selected = this.selected.filter((id) => this.ovens.some((oven) => oven.id === id && this.action(oven) === mode));
        this.error = '';
      } catch (error) {
        this.error = errorText(error, 'No se pudo actualizar el mapa.');
      }
      this.loading = false;
    },
    withState(oven, batterie) {
      let state = 'free';
      let elapsed = 0;
      if (oven.load === 1) {
        elapsed = oven.cycle.date ? (this.now - toMs(oven.cycle.date, oven.cycle.time)) / HOUR : 0;
        const hours = oven.cycle.hours || batterie.cycle_hours;
        state = 'cooking';
        if (hours && elapsed >= hours) state = elapsed >= hours + LATE_HOURS ? 'late' : 'ready';
      } else if (oven.active === 2) {
        state = 'maintenance';
      } else if (oven.active !== 1 || batterie.active !== 1) {
        state = 'inactive';
      }
      return {
        ...oven, state, elapsed, batterie,
      };
    },
    detail(oven) {
      if (oven.load === 1) {
        const hours = oven.cycle.hours || oven.batterie.cycle_hours;
        const temperature = oven.cycle.temperature ? ` · ${Math.round(oven.cycle.temperature)}°` : '';
        return `${Math.max(0, Math.floor(oven.elapsed))} h${hours ? ` de ${hours}` : ''}${temperature}`;
      }
      return oven.state === 'free' ? `${oven.batterie.capacity} t` : '';
    },
    cookedText(oven) {
      if (!this.form.date || !this.form.time || !oven.cycle.date) return '';
      const hours = (toMs(this.form.date, `${this.form.time}:00`) - toMs(oven.cycle.date, oven.cycle.time)) / HOUR;
      return hours > 0 ? `${Math.round(hours)} h de cocción` : 'fecha anterior al cargue';
    },
    action(oven) {
      if (oven.load === 1) return 'discharge';
      return oven.state === 'free' ? 'charge' : 'state';
    },
    can(action) {
      return havePermission(`ovenMap.${action}`);
    },
    canSelect(oven) {
      const action = this.action(oven);
      return (this.can(action) || (action === 'charge' && this.can('state'))) && (!this.mode || this.mode === action);
    },
    isSelected(oven) {
      return this.selected.includes(oven.id);
    },
    toggle(oven) {
      this.selected = this.isSelected(oven)
        ? this.selected.filter((id) => id !== oven.id)
        : [...this.selected, oven.id];
    },
    selectable(batterie) {
      return batterie.ovens.filter((oven) => this.canSelect(oven));
    },
    allSelected(batterie) {
      return this.selectable(batterie).every((oven) => this.isSelected(oven));
    },
    toggleAll(batterie) {
      const ids = this.selectable(batterie).map(({ id }) => id);
      const others = this.selected.filter((id) => !ids.includes(id));
      this.selected = this.allSelected(batterie) ? others : [...others, ...ids];
    },
    changeYard(yard) {
      localStorage.setItem(YARD_KEY, yard);
      this.selected = [];
      this.filter = null;
    },
    async changeState(active) {
      if (this.saving) return;
      this.saving = true;
      try {
        const { data } = await ovenMapApi.state({ ovens: this.selected, active });
        this.selected = [];
        showNotifications(data.message, true, 'top-right', 4000);
        await this.load(false);
      } catch (error) {
        const text = errorText(error, 'No se pudo cambiar el estado.');
        await this.load(false);
        this.error = text;
        window.scrollTo(0, 0);
      }
      this.saving = false;
    },
    openDialog() {
      const [date, time] = new Date(Date.now() + this.clockOffset).toISOString().split('T');
      const [first] = this.selectedOvens;
      const form = {
        date, time: time.slice(0, 5), produced: {}, details: pickDetails(this.detailFields),
      };
      if (this.mode === 'charge') {
        const last = JSON.parse(localStorage.getItem(MATERIALS_KEY) || '{}');
        const valid = (id) => (this.materials.some((material) => material.id === id) ? id : null);
        form.tons = first.batterie.capacity;
        form.hours = first.batterie.cycle_hours || null;
        this.materialFields.forEach(({ key }) => {
          form[key] = valid(first[key]) || valid(last[key]);
        });
      } else {
        this.selectedOvens.forEach((oven) => {
          form.produced[oven.id] = round((oven.cycle.tons * oven.performance) / 100);
        });
      }
      this.form = form;
      this.formError = '';
      this.dialog = true;
    },
    async submit() {
      if (this.saving) return;
      this.saving = true;
      this.formError = '';
      const {
        date, time, tons, hours, starting, medium, finished, produced,
      } = this.form;
      const details = pickDetails(this.detailFields, this.form.details);
      try {
        const { data } = this.mode === 'charge'
          ? await ovenMapApi.charge({
            ovens: this.selected, date, time, tons, hours, starting, medium, finished, ...details,
          })
          : await ovenMapApi.discharge({
            items: this.selected.map((oven) => ({ oven, tons: produced[oven] })), date, time, ...details,
          });
        if (this.mode === 'charge') {
          localStorage.setItem(MATERIALS_KEY, JSON.stringify({ starting, medium, finished }));
        }
        this.dialog = false;
        this.selected = [];
        showNotifications(data.message, true, 'top-right', 4000);
        await this.load(false);
      } catch (error) {
        this.formError = errorText(error, 'No se pudo guardar.');
      }
      this.saving = false;
    },
  },
};
</script>

<style scoped>
.oven-map { padding-bottom: 88px; }
.oven-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 8px; }
.oven {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
  min-height: 84px; padding: 8px 4px; border: 1px solid; border-radius: 6px; font: inherit; cursor: pointer;
}
.oven:disabled { cursor: default; opacity: .55; }
.oven:focus-visible { outline: 3px solid #1565c0; outline-offset: 2px; }
.oven__name { font-weight: 700; font-size: 15px; }
.oven__state { font-size: 12px; font-weight: 500; }
.oven__detail { font-size: 12px; min-height: 18px; }
.oven__alert { padding: 0 6px; border-radius: 4px; background: #b71c1c; color: #fff; font-size: 11px; }
.oven__check { position: absolute; top: 4px; right: 4px; font-size: 20px; color: #1565c0; }
.oven--free { background: #e8f5e9; border-color: #81c784; color: #1b5e20; }
.oven--cooking { background: #fff8e1; border-color: #ffb300; color: #6d4100; }
.oven--ready { background: #e65100; border-color: #bf360c; color: #fff; }
.oven--late { background: #b71c1c; border-color: #7f0000; color: #fff; }
.oven--maintenance { background: #eceff1; border-color: #90a4ae; color: #37474f; }
.oven--inactive { background: #f5f5f5; border-color: #bdbdbd; color: #616161; }
.oven--selected { box-shadow: 0 0 0 3px #1565c0; }
.oven--ready .oven__check, .oven--late .oven__check { color: #fff; }
.oven-bar {
  position: fixed; right: 16px; bottom: 16px; z-index: 10; display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 8px;
  min-width: 300px; max-width: calc(100vw - 32px); padding: 12px 16px; background: #fff; border: 1px solid #bdbdbd; border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, .2);
}
.oven-dialog { width: 640px; max-width: 95vw; }
</style>
