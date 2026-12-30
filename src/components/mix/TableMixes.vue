<template>
  <div class="q-pa-md">
    <div class="row q-mt-md">
      <div class="col-12 text-center">
        <div class="row">
          <q-input
            outlined
            label="Fecha de la mezcla"
            v-model="date"
            lazy-rules
            :rules="filterRules.date"
            hide-bottom-space
            clearable
            mask="##/##/####"
            @click="$refs.qStartDateProxy.show()"
          >
            <template v-slot:append>
              <q-icon
                name="event"
                class="cursor-pointer"
              >
                <q-popup-proxy
                  ref="qStartDateProxy"
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date
                    v-model="date"
                    mask="DD/MM/YYYY"
                    @input="$refs.qStartDateProxy.hide()"
                  >
                    <div class="row items-center justify-end">
                      <q-btn
                        v-close-popup
                        label="Cerrar"
                        color="primary"
                        flat
                      />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
          <q-btn
            size="md"
            color="blue"
            @click="showModalListMixes = true;"
            class="q-ml-md"
            :disabled="selectedYard === null"
          >
            Consultar mezclas de la fecha
          </q-btn>
          <q-select
            class="q-ml-auto"
            v-model="selectedYard"
            use-input
            input-debounce="0"
            :options="optionYards"
            option-label="name"
            option-value="id"
            label="Patios"
            map-options
            emit-value
            @input="fetchMaterialsByYard()"
            @filter="filterYard"
            options-selected-class="bg-blue-grey-2 text-black"
          >
            <template v-slot:no-option>
              <q-item>
                <q-item-section class="text-grey">
                  No hay coincidencias
                </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>
      </div>
    </div>
    <q-table
      :title="title"
      :data="data"
      :columns="columns"
      row-key="amount"
      :loading="isLoadingTable"
      :filter="filter"
      separator="cell"
      class="q-mt-md"
      hide-bottom>
      <template v-slot:body="props">
        <q-tr :props="props" @click="clickRow(props)" class="row-item">
          <q-td key="material" :props="props">
            <q-icon size="xs" name="edit" />
            {{ props.row.material.label }}
            <q-popup-edit
              :value="props.row.material.label"
              v-slot="scope"
              @input="val => saveItem('material', val)"
              buttons>
              <q-select
                outlined
                v-model="scope.value"
                :options="optionsMaterials"/>
            </q-popup-edit>
          </q-td>
          <q-td key="unit" :props="props">
            {{ props.row.unit }}
          </q-td>
          <q-td key="amount" :props="props">
            <q-icon size="xs" name="edit" />
            {{ props.row.amount }}
            <q-popup-edit :value="props.row.amount" v-slot="scope" buttons
              @input="val => saveItem('amount', val)">
              <q-input type="number" v-model.number="scope.value" dense autofocus />
            </q-popup-edit>
          </q-td>
          <q-td key="percentage" :props="props">
            {{ props.row.percentage }}%
          </q-td>
          <q-td key="actions" :props="props" auto-width>
            <q-btn icon="delete" type="reset" color="primary" flat size="sm"
              class="col q-ml-sm" @click="deleteRow(props)" />
          </q-td>
        </q-tr>
      </template>
      <template v-slot:bottom-row>
        <q-tr class="total-row text-weight-bolder">
          <q-td key="material" class="text-h6 text-left">
            <q-icon size="xs" name="edit" />
            {{ mixItem.material.label }}
            <q-popup-edit
              :value="mixItem.material.label"
              v-slot="scope"
              @input="val => saveOut('material', val)"
              buttons>
              <q-select
                outlined
                v-model="scope.value"
                :options="optionsMaterials"/>
            </q-popup-edit>
          </q-td>
          <q-td key="unit" class="text-h6">
            {{ mixItem.unit }}
          </q-td>
          <q-td key="amount" class="text-h6">
            {{ mixItem.amount }}
          </q-td>
          <q-td key="percentage" class="text-h6">
            {{ mixItem.percentage }}%
          </q-td>
          <q-td auto-width class="text-h6">
            <q-btn size="sm" color="green" @click="addItem()" icon="add" :disabled="disableForm">
              Nueva fila
            </q-btn>
          </q-td>
        </q-tr>
      </template>
    </q-table>
    <q-btn
      size="md"
      color="green"
      @click="saveMix()"
      class="q-mt-md"
      :disabled="disableForm"
    >
      Guardar mezcla
    </q-btn>
    <modal-list-mixes
      v-if="showModalListMixes"
      v-model="showModalListMixes"
      :yard="selectedYard"
      :date="date"/>
  </div>
</template>
<script>
import { mapState, mapActions } from 'vuex';
import commonTypes from '../../store/modules/common/types';
import yardTypes from '../../store/modules/yard/types';
import materialTypes from '../../store/modules/material/types';
import { showNotifications } from '../../helpers/showNotifications';
import { showLoading } from '../../helpers/showLoading';
import adjustmentTypes from '../../store/modules/adjustment/types';
import { formatDateToSave } from '../../helpers/formatDateToSave';
import ModalListMixes from './ModalListMixes.vue';
import { removeAccents } from '../../helpers/removeAccents';

export default {
  data() {
    return {
      isLoadingTable: false,
      disableForm: true,
      items: [],
      title: '',
      columns: [
        {
          name: 'material',
          required: true,
          label: 'Material',
          align: 'left',
        },
        {
          name: 'unit',
          required: true,
          label: 'Unidad',
          align: 'center',
        },
        {
          name: 'amount',
          required: true,
          label: 'Cantidad',
          align: 'center',
        },
        {
          name: 'percentage',
          required: true,
          label: 'Porcentaje %',
          align: 'center',
        },
        {
          name: 'actions',
          required: true,
          label: 'Acciones',
          align: 'center',
        },
      ],
      filter: '',
      itemSelected: {},
      indexSelected: 0,
      selectedYard: null,
      copyItem: {
        material: {},
        unit: 'T',
        amount: 0,
        percentage: 0,
        actions: null,
      },
      mixItem: {
        material: {},
        unit: 'T',
        amount: 0,
        percentage: 0,
        actions: null,
      },
      newItem: {},
      optionsStatus: [
        {
          label: 'Activo',
          value: 1,
        },
        {
          label: 'Inactivo',
          value: 0,
        },
      ],
      filterRules: {
        date: [
          (val) => (!!val) || 'La fecha es requerida',
        ],
      },
      date: '',
      showModalListMixes: false,
      optionYards: [],
    };
  },
  async mounted() {
    this.date = this.dateNow();

    this.isLoadingTable = true;
    await this.fetchYards();
  },
  watch: {
    yards(val) {
      this.optionYards = [...val];
    },
    selectedYard(val) {
      this.title = `MEZCLA PARA ${this.yards.find(({ id }) => id === parseInt(val, 10)).name}`;
    },
  },
  computed: {
    ...mapState(commonTypes.PATH, {
      userYards: 'yards',
    }),
    ...mapState(yardTypes.PATH, {
      yards: 'yards',
      yardStatus: 'status',
      yardResponseMessages: 'responseMessages',
    }),
    ...mapState(materialTypes.PATH, {
      materials: 'materials',
      materialStatus: 'status',
      materialResponseMessages: 'responseMessages',
    }),
    ...mapState(adjustmentTypes.PATH, {
      adjustmentResponseMessages: 'responseMessages',
      adjustmentStatus: 'status',
    }),
    data() {
      return [...this.items];
    },
    optionsMaterials() {
      return this.materials.map(({ material, name }) => ({ label: name, value: material }));
    },
  },
  methods: {
    ...mapActions(yardTypes.PATH, {
      listYards: yardTypes.actions.LIST_YARDS,
    }),
    ...mapActions(materialTypes.PATH, {
      getMaterialsByYard: materialTypes.actions.GET_MATERIALS_BY_YARD,
    }),
    ...mapActions(adjustmentTypes.PATH, {
      saveAdjustmentMixOrRiddle: adjustmentTypes.actions.SAVE_ADJUSTMENT_MIX_OR_RIDDLE,
    }),
    async fetchYards() {
      showLoading('Cargando el formulario ...', 'Por favor, espere', true);
      if (this.userYards && this.userYards.length > 0) {
        const yards = this.userYards.join(',');
        await this.listYards({ id: encodeURI(yards), displayAll: 0, getSpecific: 1 });
        if (this.yardStatus === false) {
          this.showNotificationsRef(this.yardResponseMessages, this.yardStatus, 'top-right', 5000);
        }
        this.$q.loading.hide();
      } else {
        this.$q.loading.hide();
        this.showNotification([{ text: 'El usuario no tiene patios asignados', detail: null }], false, 'top-right', 5000);
      }
      this.isLoadingTable = false;
    },
    async fetchMaterialsByYard() {
      if (this.selectedYard !== null) {
        this.clearForm();
        showLoading('Cargando cargando materiales del patio ...', 'Por favor, espere', true);
        await this.getMaterialsByYard(this.selectedYard);
        if (this.materialStatus === false) {
          this.showNotificationsRef(this.materialResponseMessages, this.materialStatus, 'top-right', 5000);
        } else {
          this.disableForm = false;
        }
        this.$q.loading.hide();
      }
    },
    dateNow() {
      const objectDate = new Date();
      const day = objectDate.getDate();
      let month = objectDate.getMonth() + 1;

      if (month < 10) {
        month = `0${month}`;
      }

      const year = objectDate.getFullYear();
      const date = `${day}/${month}/${year}`;
      return date;
    },
    updateMixItem() {
      const amountTotal = this.items.reduce((total, item) => total + item.amount, 0);
      const percentageTotal = this.items.reduce((total, item) => total + parseFloat(item.percentage), 0);
      this.mixItem = {
        ...this.mixItem,
        amount: Number.parseFloat(amountTotal).toFixed(2),
        percentage: Number.parseFloat(percentageTotal).toFixed(2),
      };
    },
    clearForm() {
      this.items = [];
      this.mixItem = {
        material: {},
        unit: 'T',
        amount: 0,
        percentage: 0,
        actions: null,
      };
    },
    showNotification(messages, status, align, timeout) {
      showNotifications(messages, status, align, timeout);
    },
    clickRow(data) {
      this.itemSelected = { ...data.row };
      this.indexSelected = data.rowIndex;
    },
    addItem(data) {
      if (data) {
        this.items.push({ ...data });
      } else {
        this.items.push({ ...this.copyItem });
      }
    },
    deleteRow(data) {
      this.items.splice(data.rowIndex, 1);
    },
    async saveItem(field, value) {
      this.items[this.indexSelected][field] = value;

      const amountTotal = this.items.reduce((total, item) => total + item.amount, 0);
      const rows = this.items.map((item) => ({ ...item, percentage: Number.parseFloat(((item.amount / amountTotal) * 100)).toFixed(2) }));
      this.items = [...rows];
      this.updateMixItem();
    },
    async saveOut(field, value) {
      this.mixItem[field] = value;
    },
    async saveMix() {
      // Verifica si todos los elementos tienen un valor para 'material'
      let isValid = true;
      this.items.forEach((item) => {
        if (!item.material.value) {
          isValid = false;
        }
      });

      if (!isValid) {
        this.$q.dialog({
          title: 'Advertencia',
          message: 'La formula No tiene Material Asignado',
          ok: 'OK',
        });
        return;
      }
      showLoading('Guardando mezcla ...', 'Por favor, espere', true);
      const materials = this.items.map((item) => ({
        material: item.material.value,
        amount: item.amount,
        type: 'D',
      }));
      materials.push({
        material: this.mixItem.material.value,
        amount: this.mixItem.amount,
        type: 'A',
      });
      const data = {
        date: formatDateToSave(this.date),
        yard: this.selectedYard,
        origin: 'M',
        material: [
          ...materials,
        ],
      };
      await this.saveAdjustmentMixOrRiddle(data);
      if (this.adjustmentStatus === true) {
        this.clearForm();
      }
      this.showNotification(this.adjustmentResponseMessages, this.adjustmentStatus, 'top-right', 5000);
      this.$q.loading.hide();
    },
    filterYard(val, update) {
      update(() => {
        const needle = val ? removeAccents(val.trim().toLowerCase()) : '';
        this.optionYards = this.yards.filter((option) => removeAccents(option.name).toLowerCase().indexOf(needle) > -1);
      });
    },
  },
  components: {
    ModalListMixes,
  },
};
</script>
<style scoped>
  .total-row {
    background: rgb(185, 229, 207);
    text-align: center;
  }
  .row-item {
    background: rgba(184, 218, 224, 0.959);
    text-align: center;
  }
</style>
