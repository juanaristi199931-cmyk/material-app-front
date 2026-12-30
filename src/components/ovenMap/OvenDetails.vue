<template>
  <div class="row q-col-gutter-sm">
    <div v-if="title" class="col-12 text-weight-medium">{{ title }} <span class="text-weight-regular text-grey-8">(opcional)</span></div>
    <q-input
      v-for="field in fields"
      :key="field.key"
      :class="field.type === 'text' ? 'col-12' : 'col-6 col-sm-3'"
      :value="value[field.key]"
      :type="field.type"
      :step="field.step"
      :min="field.type === 'number' ? 0 : undefined"
      :suffix="field.suffix"
      :maxlength="field.type === 'text' ? 200 : undefined"
      :stack-label="field.type === 'time'"
      :label="field.label"
      :rules="[(v) => valid(field, v)]"
      hide-bottom-space
      lazy-rules
      outlined
      dense
      @input="(v) => $emit('input', { ...value, [field.key]: v })"
    />
  </div>
</template>

<script>
export default {
  name: 'OvenDetails',
  props: {
    value: { type: Object, required: true },
    fields: { type: Array, required: true },
    title: { type: String, default: '' },
  },
  methods: {
    valid(field, value) {
      if (field.type !== 'number' || value === null || value === undefined || value === '') return true;
      return (Number(value) > 0 && Number(value) <= field.max) || `Entre 0 y ${field.max}`;
    },
  },
};
</script>
