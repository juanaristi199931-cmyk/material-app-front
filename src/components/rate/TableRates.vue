<template>
  <div class="q-pa-md">
    <div class="row q-mt-md">
      <div class="col-9 text-center">
        <q-input
          dense
          debounce="400"
          color="primary"
          v-model="filter"
          class="q-ml-xs"
          placeholder="Buscar tarifa"
          clearable
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div
        class="col-3
        text-center"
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
    <div class="row items-center q-gutter-sm q-mt-xs">
      <q-select
        v-model="statusFilter"
        :options="statusOptions"
        emit-value
        map-options
        outlined
        dense
        label="Estado"
        style="min-width: 190px"
      />
      <q-toggle v-model="onlyInForce" label="Solo vigentes" />
      <q-space />
      <template v-if="canApprove">
        <q-btn
          flat
          no-caps
          color="primary"
          :label="`Escoger las ${approvable.length} del filtro`"
          :disable="!approvable.length"
          @click="selected = [...approvable]"
        />
        <q-btn
          unelevated
          no-caps
          color="primary"
          icon="verified"
          :label="toApprove.length ? `Aprobar ${toApprove.length}` : 'Aprobar'"
          :disable="!toApprove.length"
          @click="askApproval"
        />
      </template>
    </div>
    <q-table
      ref="table"
      :grid="$q.screen.xs"
      :data="visibleRates"
      :columns="columns"
      :pagination="pagination"
      row-key="id"
      :selection="canApprove ? 'multiple' : 'none'"
      :selected.sync="selected"
      :selected-rows-label="(count) => (count === 1 ? '1 escogida' : `${count} escogidas`)"
      dense
      wrap-cells
      class="q-mt-md rates-table"
    >
      <template v-slot:body-selection="scope">
        <q-checkbox v-if="isApprovable(scope.row)" v-model="scope.selected" dense :aria-label="`Escoger la tarifa ${scope.row.id}`" />
        <q-icon v-else-if="scope.row.status !== 'A'" name="block" color="grey-6" title="Usted la creó o la editó. Debe aprobarla otra persona" />
      </template>
      <template v-slot:body-cell-startDate="props">
        <q-td :props="props">
          {{ props.row.startDate }}
          <div v-if="props.row.finalDate" class="text-caption text-grey-8">hasta {{ props.row.finalDate }}</div>
        </q-td>
      </template>
      <template v-slot:body-cell-material="props">
        <q-td :props="props">
          {{ props.row.material }}
          <div v-if="props.row.conveyorCompany" class="text-caption text-grey-8">Solo {{ props.row.conveyorCompany }}</div>
        </q-td>
      </template>
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <q-badge :color="statusOf(props.row).color" :label="statusOf(props.row).label" />
          <div v-if="props.row.approvedBy" class="text-caption text-grey-8">{{ props.row.approvedBy }}, {{ props.row.approvedAt }}</div>
          <div v-else class="text-caption text-grey-8">Creada {{ props.row.createdBy ? `por ${props.row.createdBy}, ` : '' }}{{ props.row.creationDate }}</div>
        </q-td>
      </template>
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <div class="no-wrap row justify-center">
            <q-btn
              color="primary"
              field="edit"
              icon="edit"
              size="sm"
              padding="xs"
              v-if="validatedPermissions.edit.status"
              :disable="!allowed('edit', props.row).status"
              :title="allowed('edit', props.row).title"
              @click="showForm(props.row.id, 'E')"
            />
            <q-btn
              class="q-ml-xs"
              color="red"
              field="delete"
              icon="delete"
              size="sm"
              padding="xs"
              v-if="validatedPermissions.delete.status"
              :disable="!allowed('delete', props.row).status"
              :title="allowed('delete', props.row).title"
              @click="showForm(props.row.id, 'D')"
            />
            <q-btn
              v-if="canSeeHistory"
              class="q-ml-xs"
              flat
              color="primary"
              icon="history"
              size="sm"
              padding="xs"
              title="Ver historial"
              aria-label="Ver historial"
              @click="showHistory(props.row.id)"
            />
            <q-btn
              v-if="canRemove && props.row.status === 'A'"
              class="q-ml-xs"
              flat
              color="orange-9"
              icon="lock_open"
              size="sm"
              padding="xs"
              title="Quitar aprobación"
              aria-label="Quitar aprobación"
              @click="askRemoval(props.row)"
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
                      {{ column.name === 'status' ? statusOf(props.row).label : props.row[column.field] }}{{ column.name === 'startDate' && props.row.finalDate ? ` hasta ${props.row.finalDate}` : '' }}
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
                      :disable="!allowed('edit', props.row).status"
                      :title="allowed('edit', props.row).title"
                      @click="showForm(props.row.id, 'E')"
                    ></q-btn>
                  </div>
                  <div class="q-mt-xs">
                    <q-btn
                      round
                      icon="delete"
                      size="xs"
                      color="red"
                      :disable="!allowed('delete', props.row).status"
                      :title="allowed('delete', props.row).title"
                      @click="showForm(props.row.id, 'D')"
                    ></q-btn>
                  </div>
                  <div v-if="canSeeHistory" class="q-mt-xs">
                    <q-btn round flat icon="history" size="xs" color="primary" title="Ver historial" aria-label="Ver historial" @click="showHistory(props.row.id)" />
                  </div>
                  <div v-if="canRemove && props.row.status === 'A'" class="q-mt-xs">
                    <q-btn round flat icon="lock_open" size="xs" color="orange-9" title="Quitar aprobación" aria-label="Quitar aprobación" @click="askRemoval(props.row)" />
                  </div>
                  <div v-if="canApprove && isApprovable(props.row)" class="q-mt-xs">
                    <q-checkbox v-model="props.selected" dense :aria-label="`Escoger la tarifa ${props.row.id}`" />
                  </div>
                </q-item-section>
              </q-item>
            </q-list>
           </q-card>
        </div>
      </template>
    </q-table>
    <form-rates
      ref="formRateReference"
      :showNotificationsRef="showNotification"
      :listRatesMountedRef="listRatesMounted"
    />
    <rate-history ref="history" />
    <q-dialog v-model="approval.show" persistent>
      <q-card style="width: 460px; max-width: 95vw;">
        <q-card-section class="text-h6 q-pb-none">{{ approval.title }}</q-card-section>
        <q-card-section>
          <p>{{ approval.text }}</p>
          <q-input
            v-model="approval.reason"
            outlined
            autofocus
            type="textarea"
            rows="2"
            maxlength="300"
            counter
            :label="approval.id ? 'Motivo *' : 'Nota (opcional)'"
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat no-caps label="Cancelar" :disable="approval.saving" v-close-popup />
          <q-btn
            unelevated
            no-caps
            :color="approval.id ? 'orange-9' : 'primary'"
            :label="approval.id ? 'Quitar aprobación' : 'Aprobar'"
            :loading="approval.saving"
            :disable="Boolean(approval.id) && approval.reason.trim().length < 5"
            @click="saveApproval"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>
<script>
import { mapState, mapActions } from 'vuex';
import FormRates from 'components/rate/FormRates.vue';
import RateHistory from 'components/rate/RateHistory.vue';
import rateApi from '../../api/rate/rateApi';
import rateTypes from '../../store/modules/rate/types';
import { showNotifications } from '../../helpers/showNotifications';
import { showLoading } from '../../helpers/showLoading';
import { havePermission } from '../../helpers/havePermission';

const byAmount = (a, b) => Number((a || '0').replaceAll(',', '')) - Number((b || '0').replaceAll(',', ''));
const searchable = ['id', 'movement', 'startDate', 'finalDate', 'originYard', 'destinyYard', 'material', 'conveyorCompany',
  'materialPrice', 'freightPrice', 'totalPrice', 'createdBy', 'creationDate', 'approvedBy'];
const statuses = {
  P: { label: 'Pendiente', color: 'orange-9' },
  A: { label: 'Aprobada', color: 'green-8' },
  R: { label: 'Sin aprobación', color: 'red-8' },
};

export default {
  data() {
    return {
      route: '/rate',
      name: 'Tarifas',
      columns: [
        {
          name: 'id',
          align: 'left',
          label: 'N°',
          field: 'id',
          sortable: true,
          visible: true,
        },
        {
          name: 'status',
          align: 'left',
          label: 'Estado',
          field: 'status',
          sortable: true,
          visible: true,
        },
        {
          name: 'movement',
          label: 'Movimiento',
          align: 'left',
          field: 'movement',
          sortable: true,
          visible: true,
        },
        {
          name: 'startDate',
          align: 'left',
          label: 'Fecha Inicio',
          field: 'startDate',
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
          name: 'materialPrice',
          align: 'right',
          label: 'V. Material',
          field: 'materialPrice',
          sort: byAmount,
          sortable: true,
          visible: true,
        },
        {
          name: 'freightPrice',
          align: 'right',
          label: 'V. Flete',
          field: 'freightPrice',
          sort: byAmount,
          sortable: true,
          visible: true,
        },
        {
          name: 'totalPrice',
          align: 'right',
          label: 'V. Total',
          field: 'totalPrice',
          sort: byAmount,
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
        rowsPerPage: 50,
      },
      filter: '',
      statusFilter: 'all',
      statusOptions: [
        { value: 'all', label: 'Todas' },
        { value: 'P', label: 'Pendientes' },
        { value: 'A', label: 'Aprobadas' },
        { value: 'R', label: 'Sin aprobación' },
      ],
      onlyInForce: false,
      selected: [],
      approval: {
        show: false,
        saving: false,
        id: null,
        title: '',
        text: '',
        reason: '',
      },
      data: [],
    };
  },
  async mounted() {
    this.validateLogin();
  },
  computed: {
    ...mapState(rateTypes.PATH, [
      'rates',
      'responseMessages',
      'status',
      'rate',
    ]),
    canApprove() {
      return havePermission('rate.approve');
    },
    canRemove() {
      return havePermission('rate.removeApproval');
    },
    canSeeHistory() {
      return havePermission('rate.get');
    },
    visibleRates() {
      const text = (this.filter || '').trim().toLowerCase();
      return this.data.filter((rate) => (this.statusFilter === 'all' || rate.status === this.statusFilter)
        && (!this.onlyInForce || rate.inForce === 1)
        && (!text || searchable.some((field) => `${rate[field] === null ? '' : rate[field]}`.toLowerCase().includes(text))));
    },
    /** Las que puede aprobar, de todo lo que deja ver el filtro y no solo de la página. */
    approvable() {
      return this.visibleRates.filter(this.isApprovable);
    },
    /** Lo escogido que sigue visible: nunca se aprueba algo que el filtro esconde. */
    toApprove() {
      const ids = new Set(this.selected.map((rate) => rate.id));
      return this.approvable.filter((rate) => ids.has(rate.id));
    },
    validatedPermissions() {
      const statusCreate = havePermission('rate.create');
      const statusEdit = havePermission('rate.update');
      const statusDelete = havePermission('rate.delete');
      return {
        create: {
          title: statusCreate ? 'Registrar tarifa' : 'No tiene permisos para registrar tarifas',
          status: statusCreate,
        },
        edit: {
          title: statusEdit ? 'Editar tarifa' : 'No tiene permisos para editar tarifas',
          status: statusEdit,
        },
        delete: {
          title: statusDelete ? 'Eliminar tarifa' : 'No tiene permisos para eliminar tarifas',
          status: statusDelete,
        },
      };
    },
  },
  methods: {
    ...mapActions(rateTypes.PATH, {
      listRates: rateTypes.actions.LIST_RATES,
      getRate: rateTypes.actions.GET_RATE,
    }),
    async listRatesMounted() {
      showLoading('Cargando Tarifas ...', 'Por favor, espere', true);
      await this.listRates();
      if (this.status === true) {
        this.data = this.rates.map((element) => ({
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
    statusOf(rate) {
      return statuses[rate.status];
    },
    isApprovable(rate) {
      return rate.status !== 'A' && !rate.own;
    },
    allowed(action, rate) {
      if (rate.status === 'A') {
        return { status: false, title: 'Está aprobada. Primero hay que quitarle la aprobación' };
      }
      return this.validatedPermissions[action];
    },
    askApproval() {
      const total = this.toApprove.length;
      this.approval = {
        show: true,
        saving: false,
        id: null,
        rates: this.toApprove.map(({ id, version }) => ({ id, version })),
        title: total === 1 ? 'Aprobar 1 tarifa' : `Aprobar ${total} tarifas`,
        text: 'Quedarán listas para liquidar y nadie las podrá editar ni borrar mientras estén aprobadas.',
        reason: '',
      };
    },
    askRemoval(rate) {
      this.approval = {
        show: true,
        saving: false,
        id: rate.id,
        title: `Quitar la aprobación a la tarifa ${rate.id}`,
        text: 'No servirá para liquidar hasta que la aprueben otra vez. No se puede si ya se usó en una liquidación.',
        reason: '',
      };
    },
    async saveApproval() {
      const { id, rates, reason } = this.approval;
      this.approval.saving = true;
      try {
        const { data } = await (id ? rateApi.removeApproval(id, reason) : rateApi.approve({ rates, note: reason }));
        this.showNotification(data.message, true, 'top-right', 5000);
        this.approval.show = false;
        this.selected = [];
        await this.listRatesMounted();
      } catch (error) {
        this.showError(error);
      }
      this.approval.saving = false;
    },
    async showHistory(id) {
      try {
        const { data } = await rateApi.history(id);
        this.$refs.history.open(id, data.data);
      } catch (error) {
        this.showError(error);
      }
    },
    showError(error) {
      const messages = error.response && error.response.data && error.response.data.message;
      this.showNotification(Array.isArray(messages) ? messages : [{ text: 'No se completó', detail: 'Revise la conexión e intente otra vez' }], false, 'top-right', 5000);
    },
    async showForm(id, type) {
      showLoading('Preparando formulario ...', 'Por favor, espere', true);
      if (id === null) {
        this.$refs.formRateReference.showModal(id, null, type);
      } else {
        await this.getRate(id);
        if (this.status === true) {
          this.$refs.formRateReference.showModal(id, { ...this.rate }, type);
        } else {
          this.$q.loading.hide();
          this.showNotification(this.responseMessages, 'red', 'top-right', 5000);
        }
      }
    },
    showNotification(messages, status, align, timeout) {
      showNotifications(messages, status, align, timeout);
    },
    validateLogin() {
      if (localStorage.getItem('tokenMC')) {
        this.listRatesMounted();
      } else {
        this.$router.push('/');
      }
    },
  },
  components: {
    FormRates,
    RateHistory,
  },
};
</script>
<style scoped>
.rates-table >>> th,
.rates-table >>> td {
  padding-left: 6px;
  padding-right: 6px;
}
</style>
