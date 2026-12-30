<template>
  <div class="q-pa-md">
    <q-dialog
      v-model="modal.show"
      persistent
    >
      <q-card style="width: 700px; max-width: 80vw;">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">{{ modal.title }}</div>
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
          style="max-height: 60vh"
          class="scroll"
        >
          <q-form
            @submit="onSubmit"
            class="q-gutter-md"
          >
            <q-input
              v-model.trim="vehicleType.code"
              label="Código"
              outlined
              lazy-rules
              :rules="rules.code"
              :disable="disableInputs"
              hide-bottom-space
            />
            <q-input
              outlined
              v-model.trim="vehicleType.name"
              label="Nombre *"
              lazy-rules
              :rules="rules.name"
              :disable="disableInputs"
              hide-bottom-space
            />
            <q-checkbox
              left-label
              v-model="vehicleType.active"
              text-h6
              color="green"
              :disable="disableInputs"
              label="El tipo de vehículo se encuentra activo"
            />
            <q-separator />
            <div class="row text-center">
              <q-btn label="cancelar"
                type="reset"
                color="primary"
                outline class="col"
                v-close-popup
                @click="modal.show = false"
              />
              <q-btn
                label="Aceptar"
                type="submit"
                color="primary"
                class="col q-ml-sm"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>
<script>
import { mapState, mapActions } from 'vuex';
import vehicleTypeTypes from '../../store/modules/vehicleType/types';
import { showNotifications } from '../../helpers/showNotifications';
import { showLoading } from '../../helpers/showLoading';

export default {
  data() {
    return {
      modal: {
        show: false,
        title: '',
        type: '',
      },
      isLoading: false,
      vehicleType: {
        id: null,
        code: '',
        name: '',
        active: true,
      },
      rules: {
        code: [
          (val) => (!!val) || 'El código es requerido',
          (val) => (val.length >= 2) || 'El código debe tener un mínimo de 2 caracteres',
          (val) => (val.length <= 10) || 'El código debe tener un máximo de 10 caracteres',
        ],
        name: [
          (val) => (!!val) || 'El nombre es requerido',
          (val) => (val.length >= 4) || 'El nombre debe tener un mínimo de 4 caracteres',
          (val) => (val.length <= 30) || 'El nombre debe tener un máximo de 30 caracteres',
        ],
      },
    };
  },
  props: [
    'showNotificationsRef',
    'listVehicleTypesMountedRef',
  ],
  computed: {
    ...mapState(vehicleTypeTypes.PATH, [
      'status',
      'responseMessages',
    ]),
    disableInputs() {
      return this.modal.type === 'D';
    },
  },
  methods: {
    ...mapActions(vehicleTypeTypes.PATH, {
      saveVehicleType: vehicleTypeTypes.actions.SAVE_VEHICLE_TYPE,
      updateVehicleType: vehicleTypeTypes.actions.UPDATE_VEHICLE_TYPE,
      deleteVehicleType: vehicleTypeTypes.actions.DELETE_VEHICLE_TYPE,
    }),
    async onSubmit() {
      if (this.modal.type === 'C') {
        showLoading('Guardando Tipo de Vehículo ...', 'Por favor, espere', true);
        await this.saveVehicleType(this.vehicleType);
      } else if (this.modal.type === 'E') {
        showLoading('Actualizando Tipo de Vehículo ...', 'Por favor, espere', true);
        await this.updateVehicleType(this.vehicleType);
      } else if (this.modal.type === 'D') {
        showLoading('Eliminando Tipo de Vehículo ...', 'Por favor, espere', true);
        await this.deleteVehicleType(this.vehicleType.id);
      }
      if (this.status === true) {
        this.showNotificationsRef(this.responseMessages, this.status, 'top-right', 5000);
        this.$q.loading.hide();
        this.vehicleType.id = null;
        this.vehicleType.code = '';
        this.vehicleType.name = '';
        this.listVehicleTypesMountedRef();
        this.modal.show = false;
      } else {
        this.showNotification(this.responseMessages, this.status, 'top-right', 5000);
        this.$q.loading.hide();
      }
    },
    showModal(id, vehicleType, type) {
      this.vehicleType.id = id !== null ? id : null;
      this.vehicleType.code = id !== null ? vehicleType.code : '';
      this.vehicleType.name = id !== null ? vehicleType.name : '';
      this.vehicleType.active = id !== null ? vehicleType.active === 1 : true;
      this.modal.title = type === 'C' ? 'Agregar Tipo de Vehículo' : (type === 'E' ? 'Editar Tipo de Vehículo' : 'Eliminar Tipo de Vehículo');
      this.modal.type = type;
      this.modal.show = true;
    },
    showNotification(messages, status, align, timeout) {
      showNotifications(messages, status, align, timeout);
    },
  },
};
</script>
