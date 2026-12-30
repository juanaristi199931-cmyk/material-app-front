<template>
  <div class="q-pa-md">
    <div class="row">
      <div class="col-12">
        <q-toggle
          size="md"
          v-model="showFilter"
          checked-icon="visibility"
          color="green"
          label="Ver filtro"
          unchecked-icon="visibility_off"
        />
      </div>
      <div class="col-12">
        <q-slide-transition>
          <div v-show="showFilter">
            <q-form
              @submit="listTicketsMounted(false)"
              class="q-gutter-md"
            >
              <div class="row q-col-gutter-xs">
                <div class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12">
                  <q-select
                    label="Tipo"
                    v-model.trim="filter.type"
                    outlined
                    dense
                    :options="types"
                    hide-bottom-space
                    map-options
                    emit-value
                    @input="resetFilters(false)"
                  />
                </div>
                <div class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12">
                  <q-input
                    label="Fecha Inicio"
                    v-model.trim="filter.startDate"
                    outlined
                    dense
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
                            v-model="filter.startDate"
                            mask="DD/MM/YYYY"
                            :options="startDateOptions"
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
                </div>
                <div class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12">
                  <q-input
                    label="Fecha Fin"
                    v-model.trim="filter.finalDate"
                    outlined
                    dense
                    hide-bottom-space
                    clearable
                    mask="##/##/####"
                    @click="$refs.qFinalDateProxy.show()"
                  >
                    <template v-slot:append>
                      <q-icon
                        name="event"
                        class="cursor-pointer"
                      >
                        <q-popup-proxy
                          ref="qFinalDateProxy"
                          cover
                          transition-show="scale"
                          transition-hide="scale"
                        >
                          <q-date
                            v-model="filter.finalDate"
                            mask="DD/MM/YYYY"
                            :options="finalDateOptions"
                            @input="$refs.qFinalDateProxy.hide()"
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
                </div>
                <div
                  v-if="filter.type === 'D' || filter.type === 'R' || filter.type === 'V'"
                  class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12"
                >
                  <q-select
                    class="q-select-ellipsis"
                    v-model="filter.originYard"
                    outlined
                    dense
                    use-input
                    clearable
                    input-debounce="0"
                    label="Patio origen"
                    :options="optionOriginYards"
                    option-label="name"
                    option-value="id"
                    @filter="filterOriginYard"
                    hide-bottom-space map-options
                    emit-value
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
                <div
                  v-if="filter.type === 'C'"
                  class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12"
                >
                  <q-select
                    class="q-select-ellipsis"
                    v-model="filter.supplier"
                    outlined
                    dense
                    use-input
                    clearable
                    input-debounce="0"
                    label="Proveedor"
                    :options="optionSupplier"
                    option-label="name"
                    option-value="id"
                    @filter="filterSupplier"
                    hide-bottom-space map-options
                    emit-value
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
                <div
                  v-if="filter.type === 'D' || filter.type === 'R' || filter.type === 'C'"
                  class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12"
                >
                  <q-select
                    class="q-select-ellipsis"
                    v-model="filter.destinyYard"
                    outlined
                    dense
                    use-input
                    clearable
                    input-debounce="0"
                    label="Patio destino"
                    :options="optionDestinyYards"
                    option-label="name"
                    option-value="id"
                    @filter="filterDestinyYard"
                    hide-bottom-space map-options
                    emit-value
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
                <div
                  v-if="filter.type === 'V'"
                  class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12"
                >
                  <q-select
                    class="q-select-ellipsis"
                    v-model="filter.customer"
                    outlined
                    dense
                    use-input
                    clearable
                    input-debounce="0"
                    label="Cliente"
                    :options="optionCustomer"
                    option-label="name"
                    option-value="id"
                    @filter="filterCustomer"
                    hide-bottom-space
                    map-options
                    emit-value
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
                <div
                  class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12">
                  <q-select
                    class="q-select-ellipsis"
                    v-model="filter.material"
                    outlined
                    dense
                    use-input
                    clearable
                    input-debounce="0"
                    label="Material"
                    :options="optionMaterial"
                    option-label="name"
                    option-value="id"
                    @filter="filterMaterial"
                    hide-bottom-space
                    map-options
                    emit-value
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
                <div class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12">
                  <q-input
                    label="Número"
                    v-model.trim="filter.number"
                    outlined
                    dense
                  />
                </div>
                <div class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12">
                  <q-btn label="Limpiar" @click="resetFilters(true)" color="green" icon="filter_alt_off" class="q-mr-xs"/>
                  <q-btn label="Buscar" type="submit" color="primary" icon="search"  />
                </div>
              </div>
            </q-form>
            <q-separator class="q-mt-sm" />
          </div>
        </q-slide-transition>
      </div>
    </div>
    <div class="row q-mt-xs">
      <div class="col-9 text-center">
        <q-input
          dense
          debounce="400"
          color="primary"
          v-model="tableFilter"
          class="q-ml-xs"
          placeholder="Filtrar tabla"
          clearable
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div
        class="col-3 text-center"
      >
        <q-btn
          color="primary"
          label="Agregar"
          @click="showForm(null, 'C')"
          :disabled="!validatedPermissions.create.status"
          :title="validatedPermissions.create.title"
        />
      </div>
    </div>
    <q-table
      :grid="$q.screen.xs"
      :data="data"
      :columns="columns"
      :filter="tableFilter"
      :pagination="pagination"
      class="q-mt-md"
    >
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <div>
            <q-btn
              color="primary"
              field="edit"
              icon="edit"
              :disabled="!validatedPermissions.edit.status"
              :title="validatedPermissions.edit.title"
              @click="showForm(props.row.id, 'E')"
            />
            <q-btn
              class="q-ml-xs"
              color="red"
              field="delete"
              icon="delete"
              :disabled="!validatedPermissions.delete.status"
              :title="validatedPermissions.delete.title"
              @click="showForm(props.row.id, 'D')"
            />
          </div>
        </q-td>
      </template>
      <!--items for small screens-->
      <template v-slot:item="props">
        <div
          class="q-pa-xs col-xs-12 col-sm-6 col-md-4 col-lg-3 grid-style-transition"
        >
          <q-card>
            <q-list bordered separator>
              <q-item v-ripple>
                <q-item-section>
                  <template
                    v-for="column in columns"
                  >
                    <q-item-label
                      v-if="column.visible"
                      :key="column.name + '-label'"
                    >
                        {{column.label}}
                    </q-item-label>
                    <q-item-label
                      v-if="column.visible"
                      caption
                      :key="column.name + '-value'"
                    >
                      {{ props.row[column.field]}}
                    </q-item-label>
                  </template>
                </q-item-section>
                <q-item-section side>
                  <div>
                    <q-btn
                      round
                      icon="edit"
                      size="xs"
                      color="primary"
                      :disabled="!validatedPermissions.edit.status"
                      :title="validatedPermissions.edit.title"
                      @click="showForm(props.row.id, 'E')"
                    ></q-btn>
                  </div>
                  <div class="q-mt-xs">
                    <q-btn
                      round
                      icon="delete"
                      size="xs"
                      color="red"
                      :disabled="!validatedPermissions.delete.status"
                      :title="validatedPermissions.delete.title"
                      @click="showForm(props.row.id, 'D')"
                    ></q-btn>
                  </div>
                </q-item-section>
              </q-item>
            </q-list>
           </q-card>
        </div>
      </template>
    </q-table>
    <form-tickets
      ref="formTicketReference"
      :showNotificationsRef="showNotification"
      :listTicketsMountedRef="listTicketsMounted"
    />
  </div>
</template>
<script>
import { mapState, mapActions } from 'vuex';
import { formatDateToSave } from 'src/helpers/formatDateToSave.js';
import { removeAccents } from 'src/helpers/removeAccents.js';
import { addOrSubtractDays } from 'src/helpers/addOrSubtractDays';
import { getDateTime } from 'src/helpers/getDateTime';
import yardTypes from '../../store/modules/yard/types';
import thirdTypes from '../../store/modules/third/types';
import materialTypes from '../../store/modules/material/types';
import FormTickets from './FormTickets.vue';
import ticketTypes from '../../store/modules/ticket/types';
import { showNotifications } from '../../helpers/showNotifications';
import { showLoading } from '../../helpers/showLoading';
import { havePermission } from '../../helpers/havePermission';

export default {
  data() {
    return {
      route: '/ticket',
      name: 'Tiquetes',
      columns: [
        {
          name: 'type',
          label: 'Tipo',
          align: 'left',
          field: 'type',
          sortable: true,
          visible: true,
        },
        {
          name: 'referralNumber',
          align: 'left',
          label: 'Número Despacho',
          field: 'referralNumber',
          sortable: true,
          visible: true,
        },
        {
          name: 'receiptNumber',
          align: 'left',
          label: 'Número Recibo',
          field: 'receiptNumber',
          sortable: true,
          visible: true,
        },
        {
          name: 'date',
          align: 'left',
          label: 'Fecha',
          field: 'date',
          sortable: true,
          visible: true,
        },
        {
          name: 'originYard',
          align: 'left',
          label: 'Patio Origen / Proveedor',
          field: 'originYard',
          sortable: true,
          visible: true,
        },
        {
          name: 'destinyYard',
          align: 'left',
          label: 'Patio Destino / Cliente',
          field: 'destinyYard',
          sortable: true,
          visible: true,
        },
        {
          name: 'material',
          align: 'left',
          label: 'Material',
          field: 'material',
          sortable: true,
          visible: true,
        },
        {
          name: 'actions',
          label: 'Acciones',
          align: 'center',
          visible: false,
        },
      ],
      pagination: {
        rowsPerPage: 30,
      },
      tableFilter: '',
      filter: {
        type: '',
        startDate: '',
        finalDate: '',
        originYard: null,
        destinyYard: null,
        supplier: null,
        customer: null,
        material: null,
        number: '',
      },
      types: [
        {
          value: '',
          label: 'Todo',
        },
        {
          value: 'D',
          label: 'Despacho',
        },
        {
          value: 'R',
          label: 'Recepción',
        },
        {
          value: 'C',
          label: 'Compra',
        },
        {
          value: 'V',
          label: 'Venta',
        },
      ],
      showFilter: true,
      optionOriginYards: [],
      optionDestinyYards: [],
      optionCustomer: [],
      optionSupplier: [],
      optionMaterial: [],
      data: [],
    };
  },
  watch: {
    thirds() {
      this.optionCustomer = this.thirds.filter((third) => (third.active === 1 && third.customer === 1));
      this.optionSupplier = this.thirds.filter((third) => (third.active === 1 && third.associated === 1));
    },
    materials() {
      this.optionMaterial = this.materials.filter((material) => material.active === 1);
    },
    watchYards() {
      this.optionOriginYards = this.yards.filter((yard) => ((yard.active === 1 || yard.id === this.filter.originYard) && yard.id !== this.filter.destinyYard));
      this.optionDestinyYards = this.yards.filter((yard) => ((yard.active === 1 || yard.id === this.filter.destinyYard) && yard.id !== this.filter.originYard));
    },
  },
  async mounted() {
    this.validateLogin();
  },
  computed: {
    ...mapState(ticketTypes.PATH, [
      'tickets',
      'responseMessages',
      'status',
      'ticket',
    ]),
    ...mapState(thirdTypes.PATH, {
      thirds: 'thirds',
      thirdStatus: 'status',
      thirdResponseMessages: 'responseMessages',
    }),
    ...mapState(materialTypes.PATH, {
      materials: 'materials',
      materialStatus: 'status',
      materialResponseMessages: 'responseMessages',
    }),
    ...mapState(yardTypes.PATH, {
      yards: 'yards',
      yardStatus: 'status',
      yardResponseMessages: 'responseMessages',
    }),
    validatedPermissions() {
      const statusCreate = havePermission('ticket.create');
      const statusEdit = havePermission('ticket.update');
      const statusDelete = havePermission('ticket.delete');
      return {
        create: {
          title: statusCreate ? 'Registrar tiquete' : 'No tiene permisos para registrar tiquetes',
          status: statusCreate,
        },
        edit: {
          title: statusEdit ? 'Editar tiquete' : 'No tiene permisos para editar tiquetes',
          status: statusEdit,
        },
        delete: {
          title: statusDelete ? 'Eliminar tiquete' : 'No tiene permisos para eliminar tiquetes',
          status: statusDelete,
        },
      };
    },
  },
  methods: {
    ...mapActions(ticketTypes.PATH, {
      fetchForTable: ticketTypes.actions.FETCH_TICKETS_FOR_TABLE,
      getTicket: ticketTypes.actions.GET_TICKET,
    }),
    ...mapActions(thirdTypes.PATH, {
      listThirds: thirdTypes.actions.LIST_THIRDS,
    }),
    ...mapActions(materialTypes.PATH, {
      listMaterials: materialTypes.actions.LIST_MATERIALS,
    }),
    ...mapActions(yardTypes.PATH, {
      listYards: yardTypes.actions.LIST_YARDS,
    }),
    async listTicketsMounted(resetFilters) {
      if (resetFilters) {
        this.resetFilters(true);
      }
      this.data = [];
      showLoading('Cargando Tiquetes ...', 'Por favor, espere', true);
      const dataType = this.filter.type === null || this.filter.type === '' ? encodeURI(' ') : this.filter.type;
      const dataFinalDate = this.filter.finalDate !== '' ? this.filter.finalDate : this.filter.startDate !== '' ? addOrSubtractDays(this.filter.startDate, 185, 'A', true) : getDateTime().date;
      this.filter.finalDate = dataFinalDate;
      const dataStartDate = this.filter.startDate !== '' ? this.filter.startDate : addOrSubtractDays(this.filter.finalDate, 185, 'S', false);
      this.filter.startDate = dataStartDate;
      const dataOriginYard = (this.filter.type === 'D' || this.filter.type === 'R' || this.filter.type === 'V') && this.filter.originYard !== null ? this.filter.originYard : 0;
      const dataDestinyYard = (this.filter.type === 'D' || this.filter.type === 'R' || this.filter.type === 'C') && this.filter.destinyYard !== null ? this.filter.destinyYard : 0;
      const dataSupplier = this.filter.type === 'C' && this.filter.supplier !== null ? this.filter.supplier : 0;
      const dataCustomer = this.filter.type === 'V' && this.filter.customer !== null ? this.filter.customer : 0;
      const dataMaterial = this.filter.material === null ? 0 : this.filter.material;
      const dataNumber = this.filter.number === null || this.filter.number === '' ? encodeURI(' ') : this.filter.number;
      const filterOptions = {
        type: dataType,
        startDate: formatDateToSave(dataStartDate),
        finalDate: formatDateToSave(dataFinalDate),
        originYard: dataOriginYard,
        destinyYard: dataDestinyYard,
        supplier: dataSupplier,
        customer: dataCustomer,
        material: dataMaterial,
        number: dataNumber,
      };
      await this.fetchForTable(filterOptions);
      if (this.status === true) {
        this.data = this.tickets.map((element) => ({
          ...element,
          showEdit: true,
          showDelete: true,
        }));
        this.$q.loading.hide();
      } else {
        this.showNotification(this.responseMessages, this.status, 'top-right', 5000);
        this.data = [];
        this.$q.loading.hide();
      }
    },
    async showForm(id, type) {
      showLoading('Preparando formulario ...', 'Por favor, espere', true);
      if (id === null) {
        this.$refs.formTicketReference.showModal(id, null, type);
      } else {
        await this.getTicket(id);
        if (this.status === true && this.ticket.settled) {
          this.$q.loading.hide();
          this.showNotification([{ text: `No se puede ${type === 'D' ? 'eliminar' : 'editar'} el tiquete`, detail: this.ticket.settled }], false, 'top-right', 8000);
        } else if (this.status === true) {
          this.$refs.formTicketReference.showModal(id, { ...this.ticket }, type);
        } else {
          this.$q.loading.hide();
          this.showNotification(this.responseMessages, 'red', 'top-right', 5000);
        }
      }
    },
    filterSupplier(val, update) {
      update(() => {
        const needle = val ? removeAccents(val.trim().toLowerCase()) : '';
        this.optionSupplier = this.thirds.filter((option) => (removeAccents(option.name).toLowerCase().indexOf(needle) > -1 && option.active === 1 && option.associated === 1));
      });
    },
    filterCustomer(val, update) {
      update(() => {
        const needle = val ? removeAccents(val.trim().toLowerCase()) : '';
        this.optionCustomer = this.thirds.filter((option) => (removeAccents(option.name).toLowerCase().indexOf(needle) > -1 && option.active === 1 && option.customer === 1));
      });
    },
    filterMaterial(val, update) {
      update(() => {
        const needle = val ? removeAccents(val.trim().toLowerCase()) : '';
        this.optionMaterial = this.materials.filter((option) => (removeAccents(option.name).toLowerCase().indexOf(needle) > -1 && option.active === 1));
      });
    },
    filterOriginYard(val, update) {
      update(() => {
        const needle = val ? removeAccents(val.trim().toLowerCase()) : '';
        this.optionOriginYards = this.yards.filter((yard) => (((yard.active === 1 || yard.id === this.filter.originYard) && yard.id !== this.filter.destinyYard) && removeAccents(yard.name).toLowerCase().indexOf(needle) > -1));
      });
    },
    filterDestinyYard(val, update) {
      update(() => {
        const needle = val ? removeAccents(val.trim().toLowerCase()) : '';
        this.optionDestinyYards = this.yards.filter((yard) => (((yard.active === 1 || yard.id === this.filter.destinyYard) && yard.id !== this.filter.originYard) && removeAccents(yard.name).toLowerCase().indexOf(needle) > -1));
      });
    },
    startDateOptions(date) {
      if (!this.filter.finalDate) return true;
      const [day, month, year] = this.filter.finalDate.split('/');
      const endDate = new Date(year, month - 1, day);
      const minDate = new Date(endDate);
      minDate.setDate(minDate.getDate() - 185);
      const min = `${minDate.getFullYear()}/${String(minDate.getMonth() + 1).padStart(2, '0')}/${String(minDate.getDate()).padStart(2, '0')}`;
      const max = `${endDate.getFullYear()}/${String(endDate.getMonth() + 1).padStart(2, '0')}/${String(endDate.getDate()).padStart(2, '0')}`;
      return date >= min && date <= max;
    },
    finalDateOptions(date) {
      if (!this.filter.startDate) return true;
      const [day, month, year] = this.filter.startDate.split('/');
      const startDate = new Date(year, month - 1, day);
      const maxDate = new Date(startDate);
      maxDate.setDate(maxDate.getDate() + 185);
      const min = `${startDate.getFullYear()}/${String(startDate.getMonth() + 1).padStart(2, '0')}/${String(startDate.getDate()).padStart(2, '0')}`;
      const max = `${maxDate.getFullYear()}/${String(maxDate.getMonth() + 1).padStart(2, '0')}/${String(maxDate.getDate()).padStart(2, '0')}`;
      return date >= min && date <= max;
    },
    showNotification(messages, status, align, timeout) {
      showNotifications(messages, status, align, timeout);
    },
    resetFilters(resetAll) {
      this.tableFilter = '';
      this.filter.type = resetAll === true ? '' : this.filter.type;
      this.filter.startDate = resetAll === true ? '' : this.filter.startDate;
      this.filter.finalDate = resetAll === true ? '' : this.filter.finalDate;
      this.filter.originYard = resetAll === true ? null : this.filter.originYard;
      this.filter.destinyYard = resetAll === true ? null : this.filter.destinyYard;
      this.filter.supplier = resetAll === true ? null : this.filter.supplier;
      this.filter.customer = resetAll === true ? null : this.filter.customer;
      this.filter.material = resetAll === true ? null : this.filter.material;
      this.filter.number = resetAll === true ? '' : this.filter.number;
      const {
        type,
        originYard,
        destinyYard,
        supplier,
        customer,
      } = this.filter;
      this.filter.originYard = type === 'C' ? null : originYard;
      this.filter.destinyYard = type === 'V' ? null : destinyYard;
      this.filter.supplier = type === 'C' ? supplier : null;
      this.filter.customer = type === 'V' ? customer : null;
    },
    async validateLogin() {
      if (localStorage.getItem('tokenMC')) {
        await Promise.all([
          this.listYards({
            id: '0,0',
            displayAll: 0,
            getSpecific: 0,
          }),
          this.listThirds({
            displayAll: 0,
            type: '%20',
            third: '0,0,0',
            origin: encodeURI(' '),
            startDate: encodeURI(' '),
            finalDate: encodeURI(' '),
          }),
          this.listMaterials({ displayAll: 0, id: 0 }),
        ]);
        if (this.thirdStatus === true && this.materialStatus === true && this.yardStatus === true) {
          this.listTicketsMounted(true);
        } else {
          this.$q.loading.hide();
          if (this.thirdStatus === false) {
            this.showNotificationsRef(this.thirdResponseMessages, this.thirdStatus, 'top-right', 5000);
          }
          if (this.materialStatus === false) {
            this.showNotificationsRef(this.materialResponseMessages, this.materialStatus, 'top-right', 5000);
          }
          if (this.yardStatus === false) {
            this.showNotificationsRef(this.yardResponseMessages, this.yardStatus, 'top-right', 5000);
          }
        }
      } else {
        this.$router.push('/');
      }
    },
  },
  components: {
    FormTickets,
  },
};
</script>
