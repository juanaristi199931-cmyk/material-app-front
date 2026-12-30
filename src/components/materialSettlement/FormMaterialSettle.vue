<template>
  <div class="q-pa-md">
    <q-dialog v-model="modal.show" persistent>
      <q-card style="width: 95vw; max-width: 95vw;">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6"> {{ title }} </div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-separator />
        <q-card-section style="max-height: 85vh" class="scroll">
          <div class="row" v-if="actionType === 'S'">
            <q-toggle size="md" v-model="showFilter" checked-icon="visibility" color="green" label="Ver filtro"
              unchecked-icon="visibility_off" />
          </div>
          <q-slide-transition v-if="actionType === 'S'">
            <div v-show="showFilter">
              <q-form @submit="onFilterSubmit" class="q-gutter-md">
                <div class="row">
                  <div class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pr-md-xs">
                    <q-select
                      outlined
                      label="Tipo"
                      v-model="filter.type"
                      :options="types"
                      hide-bottom-space
                      lazy-rules
                      :rules="filterRules.type"
                      map-options
                      emit-value
                    />
                  </div>
                  <div
                    class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pr-md-xs q-pl-md-xs q-pt-sm-xs q-pt-xs-xs q-pt-md-none">
                    <q-input outlined label="Fecha Inicio" :disable="disableInputs" v-model="filter.startDate"
                      lazy-rules :rules="filterRules.startDate" hide-bottom-space clearable mask="##/##/####"
                      @click="$refs.qStartDateProxy.show()">
                      <template v-slot:append>
                        <q-icon name="event" class="cursor-pointer">
                          <q-popup-proxy ref="qStartDateProxy" cover transition-show="scale" transition-hide="scale">
                            <q-date v-model="filter.startDate" mask="DD/MM/YYYY"
                              :options="date => filter.finalDate ? date <= filter.finalDate.split('/').reverse().join('/') : true"
                              @input="$refs.qStartDateProxy.hide()">
                              <div class="row items-center justify-end">
                                <q-btn v-close-popup label="Cerrar" color="primary" flat />
                              </div>
                            </q-date>
                          </q-popup-proxy>
                        </q-icon>
                      </template>
                    </q-input>
                  </div>
                  <div
                    class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pl-md-xs q-pt-sm-xs q-pt-xs-xs q-pt-md-none">
                    <q-input outlined label="Fecha Fin" :disable="disableInputs" v-model="filter.finalDate" lazy-rules
                      :rules="filterRules.finalDate" hide-bottom-space clearable mask="##/##/####"
                      @click="$refs.qFinalDateProxy.show()">
                      <template v-slot:append>
                        <q-icon name="event" class="cursor-pointer">
                          <q-popup-proxy ref="qFinalDateProxy" cover transition-show="scale" transition-hide="scale">
                            <q-date v-model="filter.finalDate" mask="DD/MM/YYYY"
                              :options="date => filter.startDate ? date >= filter.startDate.split('/').reverse().join('/') : true"
                              @input="$refs.qFinalDateProxy.hide()">
                              <div class="row items-center justify-end">
                                <q-btn v-close-popup label="Cerrar" color="primary" flat />
                              </div>
                            </q-date>
                          </q-popup-proxy>
                        </q-icon>
                      </template>
                    </q-input>
                  </div>
                </div>
                <div class="row q-mt-xs">
                  <div class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pr-md-xs">
                    <q-select v-if="filter.type === 'C'" outlined v-model="filter.supplier" use-input clearable
                      input-debounce="0" label="Proveedor" :disable="disableInputs" :options="optionSupplier"
                      option-label="name" option-value="id" reactive-rules :rules="filterRules.supplier"
                      @filter="filterSupplier" hide-bottom-space map-options emit-value>
                      <template v-slot:no-option>
                        <q-item>
                          <q-item-section class="text-grey">
                            No hay coincidencias
                          </q-item-section>
                        </q-item>
                      </template>
                    </q-select>
                    <q-select v-if="filter.type === 'V'" outlined v-model="filter.customer" use-input clearable
                      input-debounce="0" label="Cliente" :disable="disableInputs" :options="optionCustomer"
                      option-label="name" option-value="id" reactive-rules :rules="filterRules.customer"
                      @filter="filterCustomer" hide-bottom-space map-options emit-value>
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
                    class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pr-md-xs q-pl-md-xs q-pt-sm-xs q-pt-xs-xs q-pt-md-none">
                    <q-select outlined v-model="filter.material" use-input clearable input-debounce="0" label="Material"
                      :disable="disableInputs" :options="optionMaterial" option-label="name" option-value="id"
                      reactive-rules :rules="filterRules.material" @filter="filterMaterial" hide-bottom-space
                      map-options emit-value @input="resetMaterialInputs('MA')">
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
                    class="col col-md-4 col-lg-4 col-xl-4 col-sm-12 col-xs-12 q-pl-md-xs q-pt-sm-xs q-pt-xs-xs q-pt-md-none vertical-middle">
                    <div>
                      <span class="label text-grey-7">Medición: </span>
                      <q-radio @input="resetMaterialInputs('MT')" class="q-mt-none" v-model="filter.materialType"
                        val="T" label="Tonelada" reactive-rules :rules="filterRules.materialType" hide-bottom-space />
                      <q-radio @input="resetMaterialInputs('MT')" class="q-mt-none" v-model="filter.materialType"
                        val="U" label="Viaje" reactive-rules :rules="filterRules.materialType" hide-bottom-space />
                    </div>
                  </div>
                </div>
                <div class="row text-center">
                  <q-btn label="Buscar" type="submit" color="primary" class="col q-ml-sm" />
                </div>
              </q-form>
              <q-separator class="q-mt-sm" />
            </div>
          </q-slide-transition>
          <trips-without-rate v-if="actionType === 'S'" :trips="tripsWithoutRate" />
          <q-table :grid="$q.screen.lt.md" :data="data" :columns="columns" class="q-mt-md" wrap-cells
            :rows-per-page-options="[0]" :hide-pagination="true">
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
                  <q-input
                    v-if="props.row.materialUnit === 'T' && props.row.settleReceiptWeight === true" v-model.trim="props.row.auxNetWeight"
                    :disable="!props.row.settleReceiptWeight" outlined dense
                    @input="formatAuxNetWeight(props.pageIndex, false, 2), recalculateValues(props.pageIndex), recalculateRoyaltiesWeightItem(props.row, props.pageIndex)"
                    @blur="formatAuxNetWeight(props.pageIndex, true, 2)"
                    @focus="formatAuxNetWeight(props.pageIndex, false, 2)"
                  />
                </q-td>
                <q-td
                  key="materialPrice"
                  :props="props"
                  class="lateral-paddings"
                >
                  {{ props.row.materialPrice }}
                  <div class="text-caption text-grey-8">{{ props.row.rateId ? `Tarifa ${props.row.rateId}` : 'Anterior al control' }}</div>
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
                  class="lateral-paddings"
                  :props="props"
                >
                  <q-checkbox
                    v-if="props.row.materialUnit !== 'U'" v-model.trim="props.row.settleReceiptWeight"
                    outlined
                    dense
                    @input="props.row.auxNetWeight = 0;recalculateValues(props.pageIndex);recalculateRoyaltiesWeightItem(props.row,props.pageIndex)"
                  />
                </q-td>
              </q-tr>
            </template>
            <template v-slot:bottom-row v-if="data && data.length > 0">
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="7"
                >
                  SUBTOTAL
                </q-td>
                <q-td
                  class="lateral-paddings"
                  key="subtotalWeight"
                  colspan="1"
                >
                  {{ subtotalWeight }}
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="2"
                />
                <q-td
                  class="lateral-paddings"
                  key="totalValue"
                  colspan="1"
                >
                  {{ totalValue }}
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="1"
                />
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="5"
                >
                  FACTOR DE CONVERSION
                </q-td>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="1"
                >
                  <q-input
                    v-model.trim="conversionFactor"
                    outlined
                    dense
                    @input="formatConversionFactor(false, 4)"
                    @blur="formatConversionFactor(true, 4)"
                    @focus="formatConversionFactor(false, 4)"
                    :disable="!useConversionFactor"
                  />
                </q-td>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="1"
                >
                  REGALIAS
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="1"
                  key="subtotalWeightRoyalties"
                >
                  {{ subtotalWeightRoyalties }}
                </q-td>
                <q-td
                  class="lateral-paddings"
                  colspan="1"
                />
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="1"
                >
                  <q-input
                    v-model.trim="royalties"
                    outlined
                    dense
                    @input="formatRoyalties(false, 2)"
                    @blur="formatRoyalties(true, 2)"
                    @focus="formatRoyalties(false, 2)"
                  />
                </q-td>
                <q-td
                  class="lateral-paddings"
                  key="royaltiesSubtotal"
                  colspan="2"
                >
                  {{ royaltiesSubtotal }}
                </q-td>
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="7"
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
                  key="retentionSubtotal"
                  colspan="2"
                >
                  {{ IVASubtotal }}
                </q-td>
              </q-tr>
              <q-tr>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="7"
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
                  colspan="7"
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
                  colspan="7"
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
                  colspan="7"
                >
                  OBSERVACION
                </q-td>
                <q-td
                  class="text-right text-bold lateral-paddings"
                  colspan="4"
                >
                  <q-input
                    class="q-mt-xs"
                    :input-style="{ resize: 'none' }"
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
import materialTypes from '../../store/modules/material/types';
import materialSettlementTypes from '../../store/modules/materialSettlement/types';
import { showNotifications } from '../../helpers/showNotifications';
import { showLoading } from '../../helpers/showLoading';
import { removeAccents } from '../../helpers/removeAccents';
import { formatDateToSave } from '../../helpers/formatDateToSave';
import { formatDecimal } from '../../helpers/formatDecimal';
import TripsWithoutRate from '../common/TripsWithoutRate.vue';

export default {
  components: { TripsWithoutRate },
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
          name: 'materialPrice',
          label: 'V. Unitario',
          align: 'left',
          field: 'materialPrice',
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
      types: [
        {
          value: 'C',
          label: 'Compra',
        },
        {
          value: 'V',
          label: 'Venta',
        },
      ],
      optionCustomer: [],
      optionSupplier: [],
      optionMaterial: [],
      filter: {
        type: 'C',
        startDate: null,
        finalDate: null,
        supplier: null,
        customer: null,
        material: null,
        materialType: null,
      },
      data: [],
      tripsWithoutRate: [],
      iva: '0',
      retention: '0',
      ICARetentions: '0',
      conversionFactor: '100',
      royalties: '0',
      observation: '',
      arrayTickets: [],
      thirdSettled: null,
      startDateSettled: null,
      finalDateSettled: null,
      filterRules: {
        type: [
          (val) => (!!val) || 'El tipo es requerido',
        ],
        startDate: [
          (val) => (!!val) || 'La fecha de inicio es requerida',
        ],
        finalDate: [
          (val) => (!!val) || 'La fecha final es requerida',
        ],
        supplier: [
          (val) => (!!val) || 'El proveedor es requerido',
        ],
        customer: [
          (val) => (!!val) || 'El cliente es requerido',
        ],
        materialType: [
          (val) => (this.filter.material !== null || (!!val)) || 'Debe seleccionar un tipo de medición o un material',
        ],
        material: [
          (val) => (this.filter.materialType !== null || (!!val)) || 'Debe seleccionar un tipo de medición o un material',
        ],
      },
      ivaValueOptions: [],
    };
  },
  props: [
    'showNotificationsRef',
    'listMaterialSettlementsMountedRef',
  ],
  watch: {
    thirds() {
      this.optionCustomer = this.thirds.filter((third) => (third.active === 1 && third.customer === 1));
      this.optionSupplier = this.thirds.filter((third) => (third.active === 1 && third.associated === 1));
    },
    materials() {
      this.optionMaterial = this.materials.filter((material) => material.active === 1);
    },
    conversionFactor() {
      this.data.forEach((item, index) => {
        this.recalculateRoyaltiesWeightItem(item, index);
      });
    },
  },
  computed: {
    ...mapState(materialSettlementTypes.PATH, [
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
    ...mapState(materialTypes.PATH, {
      materials: 'materials',
      materialStatus: 'status',
      materialResponseMessages: 'responseMessages',
    }),
    disableInputs() {
      return this.modal.type === 'D';
    },
    subtotalWeight() {
      let total = new Big('0');
      this.data.forEach((element) => {
        const valueToCalculate = element.settleReceiptWeight ? element.auxNetWeight.toString().replaceAll(',', '') : element.netWeight.toString().replaceAll(',', '');
        total = total.plus(new Big(valueToCalculate || '0'));
      });
      return formatDecimal(total, true, 2, '0.00');
    },
    subtotalWeightRoyalties() {
      let total = new Big('0');
      this.data.forEach((element) => {
        const valueToCalculate = element.fullRoyaltiesWeight.toString().replaceAll(',', '');
        total = total.plus(new Big(valueToCalculate || '0'));
      });
      return formatDecimal(total, true, 2, '0.00');
    },
    totalValue() {
      let total = new Big('0');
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
    royaltiesSubtotal() {
      const subtotalWeightRoyalties = new Big(this.subtotalWeightRoyalties.toString().replaceAll(',', '') || '0');
      const royalties = new Big(this.royalties.toString().replaceAll(',', '') || '0');
      const total = subtotalWeightRoyalties.times(royalties);
      return formatDecimal(total, true, 2, '0.00');
    },
    totalSettle() {
      const totalValue = new Big(this.totalValue.toString().replaceAll(',', '') || '0');
      const IVASubtotal = new Big(this.IVASubtotal.toString().replaceAll(',', '') || '0');
      const retentionSubtotal = new Big(this.retentionSubtotal.toString().replaceAll(',', '') || '0');
      const ICARetentionsSubtotal = new Big(this.ICARetentionsSubtotal.toString().replaceAll(',', '') || '0');
      const royaltiesSubtotal = new Big(this.royaltiesSubtotal.toString().replace(/,/g, '') || '0');
      const total = totalValue.plus(IVASubtotal).minus(retentionSubtotal).minus(ICARetentionsSubtotal).minus(royaltiesSubtotal);
      return formatDecimal(total, true, 2, '0.00');
    },
    useConversionFactor() {
      return this.data.some((item) => item.applyConversionFactor === 1);
    },
  },
  methods: {
    ...mapActions(materialSettlementTypes.PATH, {
      getTicketsToSettle: materialSettlementTypes.actions.GET_TICKETS_TO_SETTLE,
      settleTickets: materialSettlementTypes.actions.SETTLE_TICKETS,
      generatePrintDocument: materialSettlementTypes.actions.GENERATE_PRINT_DOCUMENT,
      updateSettlement: materialSettlementTypes.actions.UPDATE_MATERIAL_SETTLEMENT,
    }),
    ...mapActions(thirdTypes.PATH, {
      listThirds: thirdTypes.actions.LIST_THIRDS,
    }),
    ...mapActions(materialTypes.PATH, {
      listMaterials: materialTypes.actions.LIST_MATERIALS,
    }),
    async onFilterSubmit() {
      this.data = [];
      this.tripsWithoutRate = [];
      showLoading('Consultando tiquetes ...', 'Por favor, espere', true);
      const data = {
        type: this.filter.type,
        startDate: formatDateToSave(this.filter.startDate),
        finalDate: formatDateToSave(this.filter.finalDate),
        third: this.filter.type === 'C' ? this.filter.supplier : this.filter.customer,
        material: this.filter.material === null ? 0 : this.filter.material,
        materialType: this.filter.materialType === null ? 0 : this.filter.materialType,
      };
      await this.getTicketsToSettle(data);
      if (this.status === true) {
        if (this.IVATypeParameter === 'P') {
          this.addIVAPercentageToOptions(null);
        }
        this.thirdSettled = this.filter.type === 'C' ? this.filter.supplier : this.filter.customer;
        this.startDateSettled = formatDateToSave(this.filter.startDate);
        this.finalDateSettled = formatDateToSave(this.filter.finalDate);
        this.tripsWithoutRate = this.ticketsToSettle.filter((item) => item.rateError);
        this.data = this.ticketsToSettle.filter((item) => !item.rateError).map((item) => ({
          ...item,
          royaltiesWeight: item.netWeight,
          settleReceiptWeight: false,
          fullRoyaltiesWeight: item.netWeight,
        }));
        this.iva = this.IVADefaultValueParameter;
        this.retention = this.RetentionDefaultValueParameter;
        this.ICARetentions = '0';
        this.observation = '';
        this.conversionFactor = '100';
        this.royalties = '0';
      } else {
        this.showNotification(this.responseMessages, this.status, 'top-right', 5000);
      }
      this.$q.loading.hide();
    },
    async showModal(type) {
      this.actionType = type;
      this.id = null;
      if (type === 'S') {
        this.title = 'Liquidar Materiales';
        await Promise.all([
          this.listThirds({
            displayAll: 0,
            type: '%20',
            third: 0,
            origin: '%20',
            startDate: '%20',
            finalDate: '%20',
          }),
          this.listMaterials({ displayAll: 0, id: 0 }),
        ]);
        if (this.thirdStatus === true && this.materialStatus === true) {
          this.filter.type = 'C';
          this.filter.startDate = null;
          this.filter.finalDate = null;
          this.filter.supplier = null;
          this.filter.customer = null;
          this.filter.material = null;
          this.filter.materialType = null;
          this.showFilter = true;
          this.data = [];
          this.tripsWithoutRate = [];
          this.arrayTickets = [];
          this.modal.show = true;
        } else {
          if (this.thirdStatus === false) {
            this.showNotificationsRef(this.thirdResponseMessages, this.thirdStatus, 'top-right', 5000);
          }
          if (this.materialStatus === false) {
            this.showNotificationsRef(this.materialResponseMessages, this.materialStatus, 'top-right', 5000);
          }
        }
        this.$q.loading.hide();
      } else if (type === 'U') {
        this.id = this.settlement.id;
        this.title = `Modificar Liquidación: ${this.settlement.consecutive}`;
        this.data = this.ticketsToSettle.map((item) => ({
          ...item,
          settleReceiptWeight: item.settleReceiptWeight === 1,
          fullRoyaltiesWeight: 0,
        }));
        this.iva = this.settlement.iva.toString();
        this.conversionFactor = this.settlement.conversionFactor.toString();
        this.retention = this.settlement.retention.toString();
        this.ICARetentions = this.settlement.ICARetentions.toString();
        this.royalties = this.settlement.royalties.toString();
        this.observation = this.settlement.observation;
        this.startDateSettled = this.settlement.startDateSettled;
        this.finalDateSettled = this.settlement.finalDateSettled;
        this.thirdSettled = this.settlement.thirdSettled;
        if (this.IVATypeParameter === 'P') {
          this.addIVAPercentageToOptions(this.settlement.iva);
        }
        this.recalculateAllRoyaltiesWeightItem();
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
          weightSettled: (element.settleReceiptWeight ? element.auxNetWeight : element.netWeight).toString().replaceAll(',', ''),
          royaltiesWeight: element.royaltiesWeight.replaceAll(',', ''),
          unitValue: element.materialPrice.toString().replaceAll(',', ''),
          applyConversionFactor: element.applyConversionFactor ? 1 : 0,
        };
        this.arrayTickets.push(objectTiquets);
      });
      const data = {
        id: this.id,
        tickets: this.arrayTickets,
        type: 'M',
        IVAPercentage: this.iva.toString().replaceAll(',', ''),
        IVASubtotal: this.IVASubtotal.toString().replaceAll(',', ''),
        retentionPercentage: this.retention.toString().replaceAll(',', ''),
        retention: this.retentionSubtotal.toString().replaceAll(',', ''),
        ICARetentionsPercentage: this.ICARetentions.toString().replaceAll(',', ''),
        ICARetentions: this.ICARetentionsSubtotal.toString().replaceAll(',', ''),
        conversionFactor: this.useConversionFactor ? this.conversionFactor.toString().replaceAll(',', '') : '100',
        royalties: this.royaltiesSubtotal.toString().replaceAll(',', ''),
        baseRoyalties: this.royalties.toString().replaceAll(',', ''),
        subtotalWeightRoyalties: this.subtotalWeightRoyalties.toString().replaceAll(',', ''),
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
        this.listMaterialSettlementsMountedRef();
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
    formatAuxNetWeight(index, blur, decimalLenght) {
      this.data[index].auxNetWeight = formatDecimal(this.data[index].auxNetWeight, blur, decimalLenght, '0.00');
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
    formatConversionFactor(blur, decimalLenght) {
      this.conversionFactor = parseFloat(this.conversionFactor) === 0 ? '100' : formatDecimal(this.conversionFactor, blur, decimalLenght, '100');
    },
    formatRoyalties(blur, decimalLenght) {
      this.royalties = formatDecimal(this.royalties, blur, decimalLenght, '0.00');
    },
    resetMaterialInputs(type) {
      if (type === 'MA') {
        this.filter.materialType = null;
      } else {
        this.filter.material = null;
      }
    },
    recalculateValues(index) {
      const settleCheck = this.data[index].settleReceiptWeight;
      let valueToCalculate = (settleCheck ? this.data[index].auxNetWeight : this.data[index].netWeight).toString().replaceAll(',', '');
      let materialPrice = this.data[index].materialPrice.toString().replaceAll(',', '');
      valueToCalculate = new Big(valueToCalculate || '0');
      materialPrice = new Big(materialPrice || '0');
      const newValue = valueToCalculate.times(materialPrice).round(2);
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
    recalculateRoyaltiesWeightItem(item, index) {
      const materialConversionFactor = item.applyConversionFactor === 1;
      let conversionFactorValue = materialConversionFactor ? this.conversionFactor.toString().replaceAll(',', '') : '100';
      conversionFactorValue = parseFloat(conversionFactorValue) !== 0 && conversionFactorValue !== '' ? conversionFactorValue : '100';
      conversionFactorValue = new Big(conversionFactorValue || '0').div('100');
      let valueToCalculate = item.settleReceiptWeight ? item.auxNetWeight : item.netWeight;
      valueToCalculate = valueToCalculate.toString().replaceAll(',', '');
      valueToCalculate = new Big(valueToCalculate || '0');
      const total = valueToCalculate.div(conversionFactorValue);
      this.data[index].royaltiesWeight = formatDecimal(total, true, 7, '0.00');
      this.data[index].fullRoyaltiesWeight = total.toString();
    },
    recalculateAllRoyaltiesWeightItem() {
      this.data.forEach((element, index) => {
        this.recalculateRoyaltiesWeightItem(element, index);
      });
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
