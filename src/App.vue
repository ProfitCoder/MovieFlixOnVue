<script setup>

  import { ref } from 'vue';

  const peliculaABuscar = ref('');

</script>

<template>

  <input type="text" v-model="peliculaABuscar">
  <button >{{ peliculaABuscar }}</button>

</template>

<style scoped>
</style>
