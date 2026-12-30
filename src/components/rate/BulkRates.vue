<template>
  <div class="q-pa-md">
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-select class="bulk-type" v-model="newType" :options="movements" emit-value map-options outlined dense label="Tipo" />
      <q-input class="bulk-count" v-model="newCount" type="number" min="1" :max="maxRows" outlined dense label="Filas" />
      <q-btn unelevated no-caps color="primary" icon="add" label="Agregar" :disable="loading || Boolean(saving)" @click="addRows" />
      <q-space />
      <q-btn flat no-caps label="Limpiar" :disable="Boolean(saving) || !rows.length" @click="clear" />
      <q-btn outline no-caps color="primary" icon="fact_check" label="Validar" :loading="saving === 'check'" :disable="Boolean(saving) || !filled.length" @click="send('check')" />
      <q-btn unelevated no-caps color="primary" icon="save" :label="saveLabel" :loading="saving === 'create'" :disable="Boolean(saving) || !filled.length" @click="confirm" />
    </div>
    <div class="text-caption text-grey-8 q-mb-sm">
      También puede copiar las filas en Excel, escoger una celda y pegar (Ctrl+V). La columna Estado dice qué falta; las celdas con "—" no aplican a ese tipo. En traslados, el material vacío aplica para todos.
    </div>
    <q-banner v-if="notice.text" dense rounded :class="notice.ok ? 'bg-green-1 text-green-10' : 'bg-red-1 text-red-10'" class="q-mb-sm" role="status">
      {{ notice.text }}
      <template v-if="notice.saved" v-slot:action>
        <q-btn flat dense no-caps label="Ver tarifas" to="/rate" />
      </template>
    </q-banner>

    <datalist v-for="type in listTypes" :id="`bulk-${type}`" :key="type">
      <option v-for="option in options[type]" :key="option.id" :value="option.label" />
    </datalist>
    <datalist id="bulk-ownYard">
      <option v-for="yard in options.originYard.filter(({ id }) => userYards.includes(id))" :key="yard.id" :value="yard.label" />
    </datalist>
    <datalist v-for="yard in options.originYard" :id="`bulk-destinyYard-${yard.id}`" :key="`destiny-${yard.id}`">
      <option v-for="item in options.destinyYard.filter(({ id }) => id !== yard.id)" :key="item.id" :value="item.label" />
    </datalist>

    <div class="bulk-scroll">
      <table class="bulk">
        <thead>
          <tr>
            <th class="bulk__number">#</th>
            <th v-for="column in columns" :key="column.key" :style="{ minWidth: `${column.width}px` }">{{ column.label }}</th>
            <th class="bulk__result">Estado</th>
            <th aria-label="Acciones" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="row.id">
            <td class="bulk__number" :class="`bulk__number--${results[index].state}`" :title="results[index].text">{{ index + 1 }}</td>
            <td v-for="(column, position) in columns" :key="column.key">
              <span v-if="column.use[row.movement] === 'N'" class="bulk__empty" :title="`${column.label} no aplica en ${typeLabel(row)}`">—</span>
              <span v-else-if="column.use[row.movement] === 'A'" class="bulk__auto" title="Precio del material más flete">{{ total(row) }}</span>
              <select v-else-if="column.type === 'movement'" :value="row.movement" :aria-label="cellLabel(column, index)" @change="change(row, column, $event.target.value)" @paste="paste($event, index, position)">
                <option v-for="type in movements" :key="type.value" :value="type.value">{{ type.label }}</option>
              </select>
              <select v-else-if="column.type === 'yesNo'" :value="row[column.key]" :aria-label="cellLabel(column, index)" @change="change(row, column, $event.target.value)">
                <option>NO</option>
                <option>SI</option>
              </select>
              <input
                v-else
                :type="column.type === 'date' ? 'date' : 'text'"
                :value="row[column.key]"
                :list="listId(column, row)"
                :placeholder="column.source ? nameOf(column, row.movement) : undefined"
                :inputmode="column.type === 'amount' ? 'decimal' : undefined"
                :maxlength="column.key === 'observation' ? 600 : undefined"
                :class="{ 'text-right': column.type === 'amount' }"
                :aria-label="cellLabel(column, index)"
                autocomplete="off"
                @input="write(row, column, $event.target.value)"
                @change="change(row, column, $event.target.value)"
                @paste="paste($event, index, position)"
              >
            </td>
            <td class="bulk__result" :class="`bulk__result--${results[index].state}`">{{ results[index].text }}</td>
            <td class="bulk__actions">
              <q-btn flat round dense size="sm" icon="content_copy" :aria-label="`Duplicar fila ${index + 1}`" title="Duplicar" @click="duplicate(index)" />
              <q-btn flat round dense size="sm" icon="delete" color="negative" :aria-label="`Quitar fila ${index + 1}`" title="Quitar" @click="rows.splice(index, 1)" />
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td :colspan="columns.length + 3" class="text-center text-grey-8 q-pa-lg">{{ loading ? 'Cargando…' : 'Agregue filas para empezar.' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';
import commonTypes from '../../store/modules/common/types';
import yardApi from '../../api/yard/yardApi';
import thirdApi from '../../api/third/thirdApi';
import materialApi from '../../api/material/materialApi';
import rateBulkApi from '../../api/rateBulk/rateBulkApi';
import { errorText } from '../../helpers/ovens';
import {
  columns, movements, listTypes, listOf, nameOf, plain, toNumber, formatNumber, toDate, parseClipboard,
} from '../../helpers/rateBulk';

const MAX_ROWS = 200;
let lastId = 0;

const today = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const emptyRow = (movement) => {
  lastId += 1;
  const row = { id: lastId, serverErrors: null, checked: false };
  columns.forEach(({ key }) => { row[key] = ''; });
  return {
    ...row, movement, startDate: today(), roundTrip: 'NO',
  };
};

export default {
  name: 'BulkRates',
  data() {
    return {
      columns,
      movements,
      listTypes,
      maxRows: MAX_ROWS,
      rows: [],
      options: {
        originYard: [], destinyYard: [], supplier: [], customer: [], material: [], conveyorCompany: [],
      },
      newType: 'T',
      newCount: 1,
      notice: {},
      loading: true,
      saving: '',
    };
  },
  computed: {
    ...mapState(commonTypes.PATH, {
      userYards: 'yards',
    }),
    // Nombre (o NIT) sin tildes ni mayúsculas => id. Null si dos registros se llaman igual.
    ids() {
      return listTypes.reduce((all, type) => {
        const map = {};
        this.options[type].forEach(({ id, label, alias }) => {
          [label, alias].filter(Boolean).forEach((text) => {
            const key = plain(text);
            map[key] = key in map && map[key] !== id ? null : id;
          });
        });
        return { ...all, [type]: map };
      }, {});
    },
    results() {
      return this.rows.map((row) => {
        if (this.isBlank(row)) return { state: 'blank', text: 'Vacía: no se guarda' };
        const errors = this.errors(row);
        if (errors.length) return { state: 'error', text: errors.join('; ') };
        if (row.serverErrors && row.serverErrors.length) return { state: 'error', text: row.serverErrors.join('; ') };
        return row.checked ? { state: 'ok', text: 'Validada' } : { state: 'ready', text: 'Completa, sin validar' };
      });
    },
    filled() {
      return this.rows.filter((row) => !this.isBlank(row));
    },
    pending() {
      return this.filled.length > 0;
    },
    saveLabel() {
      const count = this.filled.length;
      return count === 1 ? 'Guardar 1 tarifa' : `Guardar ${count} tarifas`;
    },
  },
  async mounted() {
    try {
      const [yards, thirds, materials] = await Promise.all([
        yardApi.list({ id: 0, displayAll: 0, getSpecific: 0 }),
        thirdApi.list({ displayAll: 0, third: '0,0,0' }),
        materialApi.list({ displayAll: 1, id: 0 }),
      ]);
      const active = ({ data: { data } }) => data.filter((item) => item.active === 1);
      const simple = (items) => items.map(({ id, name }) => ({ id, label: name }));
      // Si dos terceros se llaman igual, el NIT los distingue en la lista.
      const named = (items) => items.map(({ id, name, nit }) => ({
        id,
        label: items.filter((item) => plain(item.name) === plain(name)).length > 1 ? `${name} (${nit})` : name,
        alias: nit,
      }));
      const people = active(thirds);
      this.options = {
        originYard: simple(active(yards)),
        destinyYard: simple(active(yards)),
        material: simple(active(materials)),
        supplier: named(people.filter((third) => third.associated === 1)),
        customer: named(people.filter((third) => third.customer === 1)),
        conveyorCompany: named(people.filter((third) => third.contractor === 1)),
      };
      this.rows = [emptyRow('T')];
    } catch (error) {
      this.notice = { ok: false, text: errorText(error, 'No se pudieron cargar los patios, terceros y materiales.') };
    }
    this.loading = false;
  },
  methods: {
    listOf,
    nameOf,
    typeLabel(row) {
      return movements.find(({ value }) => value === row.movement).label;
    },
    cellLabel(column, index) {
      return `${column.label}, fila ${index + 1}`;
    },
    isBlank(row) {
      return !columns.some(({ key, use }) => !['movement', 'startDate', 'roundTrip'].includes(key) && ['R', 'O'].includes(use[row.movement]) && row[key]);
    },
    total(row) {
      const material = toNumber(row.materialPrice);
      const freight = toNumber(row.freightPrice) || 0;
      return material === null || Number.isNaN(material) ? '' : formatNumber((material + freight).toFixed(2));
    },
    errors(row) {
      const missing = [];
      const wrong = [];
      columns.forEach((column) => {
        const { key, use } = column;
        const type = listOf(column, row.movement);
        const label = nameOf(column, row.movement);
        const text = String(row[key]).trim();
        if (!['R', 'O'].includes(use[row.movement])) return;
        if (!text) {
          if (use[row.movement] === 'R') missing.push(label);
        } else if (listTypes.includes(type)) {
          const id = this.ids[type][plain(text)];
          if (id === undefined) wrong.push(`${label} "${text}" no está en la lista`);
          else if (id === null) wrong.push(`Hay más de un registro llamado "${text}": use el NIT`);
        } else if (type === 'amount') {
          const value = toNumber(text);
          if (Number.isNaN(value)) wrong.push(`${label} no es un número`);
          else if (value < 0) wrong.push(`${label} no puede ser negativo`);
        } else if (type === 'date' && !toDate(text)) wrong.push(`${label} no es válida`);
      });
      if (missing.length) wrong.unshift(`Falta: ${missing.join(', ')}`);
      if (row.movement === 'T' && row.origin && this.samePlace(row)) wrong.push('El patio de origen y el de destino no pueden ser el mismo');
      if (row.finalDate && row.startDate && row.finalDate < row.startDate) wrong.push('La fecha final es anterior a la de inicio');
      return wrong;
    },
    // En compras y ventas el patio debe ser propio. En un traslado, el destino no muestra el patio de origen.
    listId(column, row) {
      const type = listOf(column, row.movement);
      if (!listTypes.includes(type)) return undefined;
      if (['originYard', 'destinyYard'].includes(type) && row.movement !== 'T') return 'bulk-ownYard';
      const origin = type === 'destinyYard' && this.ids.originYard[plain(row.origin)];
      return origin ? `bulk-destinyYard-${origin}` : `bulk-${type}`;
    },
    samePlace(row) {
      const origin = this.ids.originYard[plain(row.origin)];
      return Boolean(origin) && origin === this.ids.destinyYard[plain(row.destiny)];
    },
    write(row, { key }, value) {
      row[key] = value;
      row.serverErrors = null;
      row.checked = false;
      // Una fila corregida puede dejar de repetirse con otra: las demás se validan de nuevo.
      if (this.notice.text) this.notice = {};
    },
    // Deja el valor como se va a guardar. Devuelve false si el dato no aplica al tipo de la fila.
    change(row, column, value) {
      const { key, use } = column;
      const type = listOf(column, row.movement);
      if (type === 'movement') {
        const movement = movements.find((item) => item.value === value || plain(value).startsWith(item.label));
        if (!movement) return false;
        const before = row.movement;
        this.write(row, column, movement.value);
        // Un patio no sirve como proveedor ni como cliente: se borra si la lista cambia de clase.
        const people = (item, kind) => ['supplier', 'customer'].includes(item.source[kind]);
        columns.filter((item) => item.source && people(item, before) !== people(item, row.movement)).forEach((item) => { row[item.key] = ''; });
        columns.filter((item) => ['N', 'A'].includes(item.use[row.movement])).forEach((item) => {
          row[item.key] = item.key === 'roundTrip' ? 'NO' : '';
        });
        return true;
      }
      if (['N', 'A'].includes(use[row.movement])) return use[row.movement] === 'A' || !String(value).trim();
      let clean = String(value).trim();
      if (type === 'amount') clean = formatNumber(clean);
      if (type === 'date') clean = toDate(clean);
      if (type === 'yesNo') clean = ['SI', 'S', '1', 'TRUE', 'VERDADERO', 'X'].includes(plain(clean)) ? 'SI' : 'NO';
      if (listTypes.includes(type)) {
        const id = this.ids[type][plain(clean)];
        const option = id && this.options[type].find((item) => item.id === id);
        if (option) clean = option.label;
      }
      this.write(row, { key }, clean);
      // Si el nuevo origen era el destino, se vuelve a escoger el destino.
      if (key === 'origin' && row.movement === 'T' && this.samePlace(row)) row.destiny = '';
      return !(type === 'date' && !clean && String(value).trim());
    },
    paste(event, index, position) {
      const text = event.clipboardData.getData('text');
      // Un solo valor en una celda de texto se pega normal; las fechas y las tablas las reparte la app.
      if (!/[\t\n]/.test(text.replace(/\r?\n$/, '')) && columns[position].type !== 'date' && columns[position].type !== 'movement') return;
      event.preventDefault();
      let lines = parseClipboard(text);
      // Si se copió la hoja completa, sobran la columna id y los títulos.
      if (position === 0 && plain(lines[0][0]) === 'ID') lines = lines.map((line) => line.slice(1));
      if (position === 0 && plain(lines[0][0]).startsWith('TIPO')) lines = lines.slice(1);
      lines = lines.filter((line) => line.some((cell) => cell.trim()));
      const fits = MAX_ROWS - index;
      const extra = Math.max(0, lines.length - fits);
      const ignored = [];
      lines.slice(0, fits).forEach((line, offset) => {
        if (!this.rows[index + offset]) this.rows.push(emptyRow(this.rows[index].movement));
        const row = this.rows[index + offset];
        line.forEach((cell, shift) => {
          const column = columns[position + shift];
          if (column && !this.change(row, column, cell)) ignored.push(`${column.label} (fila ${index + offset + 1})`);
        });
      });
      const parts = [];
      if (ignored.length) {
        const more = ignored.length > 5 ? ` y ${ignored.length - 5} más` : '';
        parts.push(`No se tomó, porque no aplica al tipo de tarifa o no se reconoce: ${ignored.slice(0, 5).join(', ')}${more}.`);
      }
      if (extra) parts.push(`Quedaron ${extra} filas por fuera: el máximo es ${MAX_ROWS}.`);
      this.notice = parts.length ? { ok: false, text: parts.join(' ') } : {};
    },
    addRows() {
      const count = Math.min(Math.max(1, Math.floor(Number(this.newCount)) || 1), MAX_ROWS - this.rows.length);
      if (count < 1) {
        this.notice = { ok: false, text: `El máximo es ${MAX_ROWS} filas.` };
        return;
      }
      this.rows.push(...Array.from({ length: count }, () => emptyRow(this.newType)));
    },
    duplicate(index) {
      if (this.rows.length >= MAX_ROWS) return;
      const { id } = emptyRow('T');
      this.rows.splice(index + 1, 0, {
        ...this.rows[index], id, serverErrors: null, checked: false,
      });
    },
    clear() {
      const reset = () => {
        this.rows = [emptyRow(this.newType)];
        this.notice = {};
      };
      if (!this.pending) {
        reset();
        return;
      }
      this.$q.dialog({
        title: 'Limpiar la tabla',
        message: 'Se quitan todas las filas que no ha guardado.',
        cancel: { label: 'Cancelar', flat: true, noCaps: true },
        ok: { label: 'Limpiar', color: 'negative', noCaps: true },
      }).onOk(reset);
    },
    payload(row) {
      return columns.reduce((all, column) => {
        const { key, use } = column;
        const type = listOf(column, row.movement);
        const text = row[key];
        let value = text || null;
        if (['N', 'A'].includes(use[row.movement])) value = null;
        else if (listTypes.includes(type)) value = text ? this.ids[type][plain(text)] : null;
        else if (type === 'amount') value = toNumber(text);
        else if (type === 'yesNo') value = text === 'SI' ? 1 : 0;
        return { ...all, [column.source ? type : key]: value };
      }, {});
    },
    invalid() {
      const count = this.filled.filter((row) => this.errors(row).length).length;
      if (count) this.notice = { ok: false, text: `${count === 1 ? 'Hay 1 fila' : `Hay ${count} filas`} por corregir. Revise la columna Estado.` };
      return count > 0;
    },
    confirm() {
      if (this.invalid()) return;
      this.$q.dialog({
        title: this.saveLabel,
        message: 'Se guardan todas o ninguna. Después se corrigen una por una en Tarifas.',
        cancel: { label: 'Cancelar', flat: true, noCaps: true },
        ok: { label: 'Guardar', color: 'primary', noCaps: true },
      }).onOk(() => this.send('create'));
    },
    async send(action) {
      if (this.saving || this.invalid()) return;
      this.saving = action;
      const sent = this.filled;
      const mark = (list) => sent.forEach((row, index) => {
        row.serverErrors = this.withNumbers(list[index] || [], sent);
        row.checked = !row.serverErrors.length;
      });
      try {
        const { data } = await rateBulkApi[action](sent.map(this.payload));
        const [{ text }] = data.message;
        if (action === 'create') {
          this.rows = [emptyRow(this.newType)];
          this.notice = { ok: true, saved: true, text: `${text}.` };
        } else {
          mark(data.data.rows);
          this.notice = { ok: !data.data.rows.some((list) => list.length), text: `${text}.` };
        }
      } catch (error) {
        const { data } = error.response || {};
        if (data && data.data && data.data.rows) {
          mark(data.data.rows);
          this.notice = { ok: false, text: `${data.message[0].text}. ${data.message[0].detail}` };
        } else {
          this.notice = { ok: false, text: errorText(error, 'No se pudo completar.') };
        }
      }
      this.saving = '';
    },
    // El servidor cuenta solo las filas enviadas; aquí se pasa al número que se ve en la tabla.
    withNumbers(list, sent) {
      return list.map((text) => text.replace(/(igual a la fila )(\d+)/, (all, start, number) => `${start}${this.rows.indexOf(sent[number - 1]) + 1}`));
    },
  },
};
</script>

<style scoped>
.bulk-type { width: 150px; }
.bulk-count { width: 90px; }
.bulk-scroll { max-height: calc(100vh - 250px); min-height: 260px; overflow: auto; border: 1px solid #bdbdbd; }
.bulk { border-collapse: separate; border-spacing: 0; font-size: 13px; }
.bulk th { position: sticky; top: 0; z-index: 2; padding: 8px 6px; background: #1b5e20; color: #fff; text-align: left; font-weight: 600; white-space: nowrap; }
.bulk td { height: 36px; padding: 0; border-right: 1px solid #cfd8dc; border-bottom: 1px solid #cfd8dc; }
.bulk input, .bulk select { width: 100%; height: 35px; padding: 0 6px; border: 0; background: transparent; color: #212121; font: inherit; }
.bulk input::placeholder { color: #9e9e9e; }
.bulk input:focus, .bulk select:focus { outline: 2px solid #1565c0; outline-offset: -2px; background: #fff; }
.bulk .bulk__number { position: sticky; left: 0; z-index: 1; min-width: 36px; padding: 0 6px; background: #eceff1; color: #37474f; text-align: center; }
.bulk th.bulk__number { z-index: 3; background: #1b5e20; color: #fff; }
.bulk .bulk__number--error { background: #b71c1c; color: #fff; font-weight: 700; }
.bulk .bulk__number--ok { background: #1b5e20; color: #fff; }
.bulk__empty { display: block; color: #757575; text-align: center; }
.bulk__auto { display: block; padding: 0 6px; text-align: right; }
.bulk .bulk__result { min-width: 280px; max-width: 360px; padding: 4px 8px; line-height: 1.3; }
.bulk__result--error { background: #ffebee; color: #b71c1c; }
.bulk__result--ok { background: #e8f5e9; color: #1b5e20; font-weight: 600; }
.bulk__result--ready { color: #37474f; }
.bulk__result--blank { color: #757575; }
.bulk__actions { white-space: nowrap; }
</style>
