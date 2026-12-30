<template>
  <div class="q-pa-md">
    <q-dialog
      v-model="modal.show"
      persistent
    >
      <q-card style="width: 97vw; max-width: 97vw;">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6"> {{ title }} </div>
          <q-space />
          <q-btn
            icon="close"
            flat
            round
            dense
            v-close-popup
          />
        </q-card-section>
        <q-separator />
        <q-card-section
          style="max-height: 85vh"
          class="scroll"
        >
          <div class="row" v-if="actionType === 'S'">
            <q-toggle
              size="md"
              v-model="showFilter"
              checked-icon="visibility"
              color="green"
              label="Ver filtro"
              unchecked-icon="visibility_off"
            />
          </div>
          <q-slide-transition>
            <div v-show="showFilter" v-if="actionType === 'S'">
              <q-form
                @submit="onFilterSubmit"
                class="q-gutter-md"
              >
                <div class="row">
                  <div
                    class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pr-md-xs"
                  >
                    <q-input
                      outlined
                      label="Fecha Inicio"
                      :disable="disableInputs"
                      v-model="filter.startDate"
                      lazy-rules
                      :rules="filterRules.startDate"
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
                              :options="date =>  filter.finalDate ? date <= filter.finalDate.split('/').reverse().join('/') : true"
                              @input="$refs.qStartDateProxy.hide(), getConveyorCompanies()"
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
                    class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pr-md-xs q-pl-md-xs q-pt-sm-xs q-pt-xs-xs q-pt-md-none"
                  >
                    <q-input
                      outlined
                      label="Fecha Fin"
                      :disable="disableInputs"
                      v-model="filter.finalDate"
                      lazy-rules
                      :rules="filterRules.finalDate"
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
                              :options="date =>  filter.startDate ? date >= filter.startDate.split('/').reverse().join('/') : true"
                              @input="$refs.qFinalDateProxy.hide(), getConveyorCompanies()"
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
                    class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pl-md-xs q-pt-sm-xs q-pt-xs-xs q-pt-md-none"
                  >
                    <q-select
                      outlined
                      v-model="filter.conveyorCompany"
                      use-input
                      clearable
                      input-debounce="0"
                      label="Empresa Transportadora *"
                      :disable="disableInputs"
                      :options="optionConveyorCompany"
                      option-label="name"
                      option-value="id"
                      reactive-rules
                      :rules="filterRules.conveyorCompany"
                      @filter="filterConveyorCompany"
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
                </div>
                <div class="row text-center">
                  <q-btn
                    label="Buscar"
                    type="submit"
                    color="primary"
                    class="col q-ml-sm"
                  />
                </div>
              </q-form>
              <q-separator class = "q-mt-sm"/>
            </div>
          </q-slide-transition>
          <q-table
            :grid="$q.screen.lt.md"
            :data="data"
            :columns="columns"
            class="q-mt-md"
            wrap-cells
            :rows-per-page-options="[0]"
            :hide-pagination="true"
          >
            <template v-slot:body="props">
              <q-tr :props="props">
                <q-td
                  key="typeName"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.typeName }}
                </q-td>
                <q-td
                  key="roundTrip"
                  :props="props"
                  class="lateral-paddings"
                >
                  <q-checkbox
                    v-if="props.row.type === 'T'"
                    v-model.trim="props.row.roundTrip"
                    :disable="true"
                    outlined
                    dense
                  />
                </q-td>
                <q-td
                  key="date"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.date }}
                </q-td>
                <q-td
                  key="referralNumber"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.referralNumber }}
                </q-td>
                <q-td
                  key="receiptNumber"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.receiptNumber }}
                </q-td>
                <q-td
                  key="material"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.material }}
                </q-td>
                <q-td
                  key="conveyorCompany"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.conveyorCompany }}
                </q-td>
                <q-td
                  key="originYard"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.originYard }}
                </q-td>
                <q-td
                  key="destinyYard"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.destinyYard }}
                </q-td>
                <q-td
                  key="netWeight"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.netWeight }}
                </q-td>
                <q-td
                  key="auxNetWeight"
                  :props="props"
                  class="lateral-paddings"
                >
                  <template v-if="props.row.type !== 'C'">
                    <template
                      v-if="props.row.settleReceiptWeight === false && props.row.type === 'T'"
                    >
                      {{props.row.auxNetWeight}}
                    </template>
                    <template v-else-if="props.row.settleReceiptWeight === true && (props.row.type === 'T' || props.row.type === 'V')">
                      <q-input
                        v-model.trim="props.row.auxNetWeight"
                        :disable="!props.row.settleReceiptWeight"
                        outlined
                        dense
                        @input="formatAuxNetWeight(props.pageIndex, false, 2), recalculateValues(props.pageIndex)"
                        @blur="formatAuxNetWeight(props.pageIndex, true, 2)"
                        @focus="formatAuxNetWeight(props.pageIndex, false, 2)"
                      />
                    </template>
                  </template>
                </q-td>
                <q-td
                  key="freightPrice"
                  :props="props"
                  class="lateral-paddings"
                >
                  <q-input
                    v-model.trim="props.row.freightPrice"
                    outlined
                    dense
                    @input="formatFreightPrice(props.pageIndex, false, 2), recalculateValues(props.pageIndex)"
                    @blur="formatFreightPrice(props.pageIndex, true, 2)"
                    @focus="formatFreightPrice(props.pageIndex, false, 2)"
                  />
                </q-td>
                <q-td
                  key="netPrice"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.netPrice }}
                </q-td>
                <q-td
                  key="settleReceiptWeight"
                  :props="props"
                  class="lateral-paddings"
                >
                  <q-checkbox
                    v-if="props.row.materialUnit !== 'U' && props.row.type !== 'C'"
                    v-model.trim="props.row.settleReceiptWeight"
                    outlined
                    dense
                    @input="resetAuxReceiptWeight(props.row.type, props.pageIndex), recalculateValues(props.pageIndex)"
                  />
                </q-td>
              </q-tr>
            </template>
            <template v-slot:bottom-row v-if="data && data.length > 0">
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="9"
                >
                  SUBTOTAL
                </q-td>
                <q-td
                  key="subtotalWeight"
                  colspan="1"
                  class="lateral-paddings"
                >
                  {{ subtotalWeight }}
                </q-td>
                <q-td
                  colspan="2"
                  class="lateral-paddings"
                />
                <q-td
                  key="totalValue"
                  colspan="1"
                  class="lateral-paddings"
                >
                  {{ totalValue }}
                </q-td>
                <q-td
                  colspan="1"
                  class="lateral-paddings"
                />
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="9"
                >
                  IVA
                </q-td>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="1"
                >
                  <q-select
                    v-if="IVATypeParameter === 'P'"
                    outlined
                    dense
                    v-model="iva"
                    :options="ivaValueOptions"
                  />
                  <q-input
                    v-else
                    v-model.trim="iva"
                    outlined
                    dense
                    @input="formatIVA(false, 2)"
                    @blur="formatIVA(true, 2)"
                    @focus="formatIVA(false, 2)"
                  />
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="2"
                />
                <q-td
                  class="lateral-paddings"
                  key="IVASubtotal"
                  colspan="2"
                >
                  {{ IVASubtotal }}
                </q-td>
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="9"
                >
                  RETENCION EN LA FUENTE
                </q-td>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="1"
                >
                  <q-input
                    v-model.trim="retention"
                    outlined
                    dense
                    @input="formatRetention(false, 2)"
                    @blur="formatRetention(true, 2)"
                    @focus="formatRetention(false, 2)"
                  />
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="2"
                />
                <q-td
                  class="lateral-paddings"
                  key="retentionSubtotal"
                  colspan="2"
                >
                  {{ retentionSubtotal }}
                </q-td>
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="9"
                >
                  RETENCION DEL IMPUESTO DE INDUSTRIA Y COMERCIO (ICA)
                </q-td>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="1"
                >
                  <q-input
                    v-model.trim="ICARetentions"
                    outlined
                    dense
                    @input="formatICARetentions(false, 2)"
                    @blur="formatICARetentions(true, 2)"
                    @focus="formatICARetentions(false, 2)"
                  />
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="2"
                />
                <q-td
                  class="lateral-paddings"
                  key="ICARetentionsSubtotal"
                  colspan="2"
                >
                  {{ ICARetentionsSubtotal }}
                </q-td>
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="9"
                >
                  TOTAL
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="3"
                />
                <q-td
                  class="lateral-paddings"
                  key="totalSettle"
                  colspan="2"
                >
                  {{ totalSettle }}
                </q-td>
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="9"
                >
                  OBSERVACION
                </q-td>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="4"
                >
                  <q-input
                    class="q-mt-xs"
                    :input-style="{resize: 'none'}"
                    type="textarea"
                    v-model.trim="observation"
                    outlined
                    :disable="disableInputs"
                    hide-bottom-space
                    rows="3"
                    counter
                    maxlength="600"
                  />
                </q-td>
                <q-td
                  class="text-center text-bold lateral-paddings"
                  colspan="1"
                >
                  <q-btn
                    label="Liquidar"
                    color="primary"
                    @click="settle"
                  />
                </q-td>
              </q-tr>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>
<script>
import { mapState, mapActions } from 'vuex';
import Big from 'big.js';
import thirdTypes from '../../store/modules/third/types';
import freightSettlementTypes from '../../store/modules/freightSettlement/types';
import { showNotifications } from '../../helpers/showNotifications';
import { showLoading } from '../../helpers/showLoading';
import { removeAccents } from '../../helpers/removeAccents';
import { formatDateToSave } from '../../helpers/formatDateToSave';
import { formatDecimal } from '../../helpers/formatDecimal';

export default {
  data() {
    return {
      modal: {
        show: false,
        title: '',
        type: '',
      },
      actionType: '',
      title: '',
      id: null,
      isLoading: false,
      showFilter: true,
      columns: [
        {
          name: 'typeName',
          label: 'Tipo',
          align: 'left',
          field: 'typeName',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'roundTrip',
          label: 'Viaje Redondo',
          align: 'center',
          field: 'roundTrip',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'date',
          label: 'Fecha',
          align: 'left',
          field: 'date',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'referralNumber',
          label: 'N° Remisión',
          align: 'left',
          field: 'referralNumber',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'receiptNumber',
          label: 'N° Recibo',
          align: 'left',
          field: 'receiptNumber',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'material',
          label: 'Material',
          align: 'left',
          field: 'material',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'conveyorCompany',
          label: 'Emp. Transportadora',
          align: 'left',
          field: 'conveyorCompany',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'originYard',
          label: 'P. Origen / Proveedor',
          align: 'left',
          field: 'originYard',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'destinyYard',
          label: 'P. Destino / Cliente',
          align: 'left',
          field: 'destinyYard',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'netWeight',
          label: 'Cant. Despacho',
          align: 'left',
          field: 'netWeight',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'auxNetWeight',
          label: 'Cant. Recepción',
          align: 'left',
          field: 'auxNetWeight',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'freightPrice',
          label: 'V. Unitario',
          align: 'left',
          field: 'freightPrice',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'netPrice',
          label: 'V. Neto',
          align: 'left',
          field: 'netPrice',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
        {
          name: 'settleReceiptWeight',
          label: 'Liq. Cantidad Recibida',
          align: 'center',
          field: 'settleReceiptWeight',
          sortable: true,
          visible: true,
          headerClasses: 'lateral-paddings',
        },
      ],
      optionConveyorCompany: [],
      filter: {
        startDate: null,
        finalDate: null,
        conveyorCompany: null,
      },
      data: [],
      iva: '0',
      retention: '0',
      ICARetentions: '0',
      observation: '',
      arrayTickets: [],
      thirdSettled: null,
      startDateSettled: null,
      finalDateSettled: null,
      filterRules: {
        startDate: [
          (val) => (!!val) || 'La fecha de inicio es requerida',
        ],
        finalDate: [
          (val) => (!!val) || 'La fecha final es requerida',
        ],
        conveyorCompany: [
          (val) => (!!val) || 'La empresa transportadora es requerida',
        ],
      },
      ivaValueOptions: [],
    };
  },
  props: [
    'showNotificationsRef',
    'listFreightSettlementsMountedRef',
  ],
  watch: {
    thirds() {
      this.optionConveyorCompany = this.thirds.filter((third) => (third.active === 1 && third.contractor === 1));
    },
  },
  computed: {
    ...mapState(freightSettlementTypes.PATH, [
      'status',
      'responseMessages',
      'ticketsToSettle',
      'IVATypeParameter',
      'IVAValueParameter',
      'IVADefaultValueParameter',
      'RetentionDefaultValueParameter',
      'settlementToPrint',
      'settlement',
    ]),
    ...mapState(thirdTypes.PATH, {
      thirds: 'thirds',
      thirdStatus: 'status',
      thirdResponseMessages: 'responseMessages',
    }),
    disableInputs() {
      return this.modal.type === 'D';
    },
    subtotalWeight() {
      let total = new Big(0);
      this.data.forEach((element) => {
        const valueToCalculate = element.settleReceiptWeight ? element.auxNetWeight.toString().replaceAll(',', '') : element.netWeight.toString().replaceAll(',', '');
        total = total.plus(new Big(valueToCalculate || '0'));
      });
      return formatDecimal(total, true, 2, '0.00');
    },
    totalValue() {
      let total = new Big(0);
      this.data.forEach((element) => {
        total = total.plus(new Big(element.netPrice.toString().replaceAll(',', '') || '0'));
      });
      return formatDecimal(total, true, 2, '0.00');
    },
    IVASubtotal() {
      const totalValue = new Big(this.totalValue.toString().replaceAll(',', '') || '0');
      const iva = new Big(this.iva.toString().replaceAll(',', '') || '0');
      const total = iva.div(100).times(totalValue);
      return formatDecimal(total, true, 2, '0.00');
    },
    retentionSubtotal() {
      const totalValue = new Big(this.totalValue.toString().replaceAll(',', '') || '0');
      const retention = new Big(this.retention.toString().replaceAll(',', '') || '0');
      const total = totalValue.div(100).times(retention);
      return formatDecimal(total, true, 2, '0.00');
    },
    ICARetentionsSubtotal() {
      const totalValue = new Big(this.totalValue.toString().replaceAll(',', '') || '0');
      const ICARetentions = new Big(this.ICARetentions.toString().replaceAll(',', '') || '0');
      const total = totalValue.times(ICARetentions).div(1000);
      return formatDecimal(total, true, 2, '0.00');
    },
    totalSettle() {
      const totalValue = new Big(this.totalValue.toString().replaceAll(',', '') || '0');
      const IVASubtotal = new Big(this.IVASubtotal.toString().replaceAll(',', '') || '0');
      const retentionSubtotal = new Big(this.retentionSubtotal.toString().replaceAll(',', '') || '0');
      const ICARetentionsSubtotal = new Big(this.ICARetentionsSubtotal.toString().replaceAll(',', '') || '0');
      const total = totalValue.plus(IVASubtotal).minus(retentionSubtotal).minus(ICARetentionsSubtotal);
      return formatDecimal(total, true, 2, '0.00');
    },
  },
  methods: {
    ...mapActions(freightSettlementTypes.PATH, {
      getTicketsToSettle: freightSettlementTypes.actions.GET_TICKETS_TO_SETTLE,
      settleTickets: freightSettlementTypes.actions.SETTLE_TICKETS,
      generatePrintDocument: freightSettlementTypes.actions.GENERATE_PRINT_DOCUMENT,
      updateSettlement: freightSettlementTypes.actions.UPDATE_FREIGHT_SETTLEMENT,
    }),
    ...mapActions(thirdTypes.PATH, {
      listThirds: thirdTypes.actions.LIST_THIRDS,
    }),
    async onFilterSubmit() {
      this.data = [];
      showLoading('Consultando tiquetes ...', 'Por favor, espere', true);
      const data = {
        startDate: formatDateToSave(this.filter.startDate),
        finalDate: formatDateToSave(this.filter.finalDate),
        third: this.filter.conveyorCompany,
      };
      await this.getTicketsToSettle(data);
      if (this.status === true) {
        if (this.IVATypeParameter === 'P') {
          this.addIVAPercentageToOptions(null);
        }
        this.thirdSettled = this.filter.conveyorCompany;
        this.startDateSettled = formatDateToSave(this.filter.startDate);
        this.finalDateSettled = formatDateToSave(this.filter.finalDate);
        this.data = this.ticketsToSettle.map((item) => ({
          ...item,
          roundTrip: item.roundTrip === 1,
          originalAuxNetWeight: item.auxNetWeight,
          settleReceiptWeight: false,
        }));
        this.iva = this.IVADefaultValueParameter;
        this.retention = this.RetentionDefaultValueParameter;
        this.ICARetentions = '0';
        this.observation = '';
      } else {
        this.showNotification(this.responseMessages, this.status, 'top-right', 5000);
      }
      this.$q.loading.hide();
    },
    async showModal(type) {
      this.actionType = type;
      this.id = null;
      if (type === 'S') {
        this.title = 'Liquidar Fletes';
        this.id = null;
        this.filter.type = 'C';
        this.filter.startDate = null;
        this.filter.finalDate = null;
        this.filter.conveyorCompany = null;
        this.filter.material = null;
        this.filter.materialType = null;
        this.showFilter = true;
        this.data = [];
        this.arrayTickets = [];
        this.modal.show = true;
        this.$q.loading.hide();
      } else if (type === 'U') {
        this.id = this.settlement.id;
        this.title = `Modificar Liquidación: ${this.settlement.consecutive}`;
        this.data = this.ticketsToSettle.map((item) => ({
          ...item,
          settleReceiptWeight: item.settleReceiptWeight === 1,
          roundTrip: item.roundTrip === 1,
        }));
        this.iva = this.settlement.iva.toString();
        this.retention = this.settlement.retention.toString();
        this.ICARetentions = this.settlement.ICARetentions.toString();
        this.observation = this.settlement.observation;
        this.startDateSettled = this.settlement.startDateSettled;
        this.finalDateSettled = this.settlement.finalDateSettled;
        this.thirdSettled = this.settlement.thirdSettled;
        if (this.IVATypeParameter === 'P') {
          this.addIVAPercentageToOptions(this.settlement.iva);
        }
        this.modal.show = true;
        this.$q.loading.hide();
      }
    },
    async settle() {
      showLoading('Generando la liquidación ...', 'Por favor, espere', true);
      this.arrayTickets = [];
      this.data.forEach((element) => {
        const objectTiquets = {
          id: element.id,
          netValue: element.netPrice.toString().replaceAll(',', ''),
          settleReceiptWeight: element.settleReceiptWeight === true ? 1 : 0,
          weightSettled: (element.settleReceiptWeight === true ? element.auxNetWeight : element.netWeight).toString().replaceAll(',', ''),
          unitValue: element.freightPrice.toString().replaceAll(',', ''),
        };
        this.arrayTickets.push(objectTiquets);
      });
      const data = {
        id: this.id,
        tickets: [...this.arrayTickets],
        type: 'F',
        IVAPercentage: this.iva.toString().replaceAll(',', ''),
        IVASubtotal: this.IVASubtotal.toString().replaceAll(',', ''),
        retentionPercentage: this.retention.toString().replaceAll(',', ''),
        retention: this.retentionSubtotal.toString().replaceAll(',', ''),
        ICARetentionsPercentage: this.ICARetentions.toString().replaceAll(',', ''),
        ICARetentions: this.ICARetentionsSubtotal.toString().replaceAll(',', ''),
        settledSubtotal: this.totalValue.toString().replaceAll(',', ''),
        weightSubtotal: this.subtotalWeight.toString().replaceAll(',', ''),
        totalSettled: this.totalSettle.toString().replaceAll(',', ''),
        third: this.thirdSettled,
        startDate: this.startDateSettled,
        finalDate: this.finalDateSettled,
        observation: this.observation,
      };
      if (this.actionType === 'S') {
        await this.settleTickets(data);
      } else {
        await this.updateSettlement(data);
      }
      if (this.status === true) {
        this.listFreightSettlementsMountedRef();
        this.showNotificationsRef(this.responseMessages, this.status, 'top-right', 5000);
        this.generatePrintDocument(this.settlementToPrint);
        this.modal.show = false;
      } else {
        this.showNotification(this.responseMessages, this.status, 'top-right', 5000);
      }
      this.$q.loading.hide();
    },
    async getConveyorCompanies() {
      this.filter.conveyorCompany = null;
      this.optionConveyorCompany = [];
      if (this.filter.startDate !== null && this.filter.startDate !== '' && this.filter.finalDate !== null && this.filter.finalDate !== '') {
        await this.listThirds({
          displayAll: 0,
          type: '%20',
          third: '0',
          origin: 'FS',
          startDate: formatDateToSave(this.filter.startDate),
          finalDate: formatDateToSave(this.filter.finalDate),
        });
        if (this.thirdStatus === false) {
          this.showNotificationsRef(this.thirdResponseMessages, this.thirdStatus, 'top-right', 5000);
        }
      }
    },
    filterConveyorCompany(val, update) {
      update(() => {
        const needle = val ? removeAccents(val.trim().toLowerCase()) : '';
        this.optionConveyorCompany = this.thirds.filter((option) => (removeAccents(option.name).toLowerCase().indexOf(needle) > -1 && option.active === 1 && option.contractor === 1));
      });
    },
    formatAuxNetWeight(index, blur, decimalLenght) {
      this.data[index].auxNetWeight = formatDecimal(this.data[index].auxNetWeight, blur, decimalLenght, '0.00');
    },
    formatFreightPrice(index, blur, decimalLenght) {
      this.data[index].freightPrice = formatDecimal(this.data[index].freightPrice, blur, decimalLenght, '0.00');
    },
    formatIVA(blur, decimalLenght) {
      this.iva = formatDecimal(this.iva, blur, decimalLenght, '0.00');
    },
    formatRetention(blur, decimalLenght) {
      this.retention = formatDecimal(this.retention, blur, decimalLenght, '0.00');
    },
    formatICARetentions(blur, decimalLenght) {
      this.ICARetentions = formatDecimal(this.ICARetentions, blur, decimalLenght, '0.00');
    },
    resetAuxReceiptWeight(type, index) {
      this.data[index].auxNetWeight = type === 'T' ? this.data[index].originalAuxNetWeight : 0;
    },
    recalculateValues(index) {
      const settleCheck = this.data[index].settleReceiptWeight;
      let valueToCalculate = settleCheck === true ? this.data[index].auxNetWeight.toString().replaceAll(',', '') : this.data[index].netWeight.toString().replaceAll(',', '');
      let freightPrice = this.data[index].freightPrice.toString().replaceAll(',', '');
      valueToCalculate = new Big(valueToCalculate || '0');
      freightPrice = new Big(freightPrice || '0');
      const newValue = valueToCalculate.times(freightPrice);
      this.data[index].netPrice = formatDecimal(newValue, true, 2, '0.00');
    },
    addIVAPercentageToOptions(value) {
      let data = [...this.IVAValueParameter];
      if (value !== null) {
        value = value.toString();
        data.push(value);
        data = [...new Set(data)];
        data.sort();
      }
      this.ivaValueOptions = [...data];
    },
    showNotification(messages, status, align, timeout) {
      showNotifications(messages, status, align, timeout);
    },
  },
};
</script>
<style scoped>
:deep(.lateral-paddings) {
  padding-left: 8px !important;
  padding-right: 8px !important;
}
</style>
