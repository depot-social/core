<template>
  <BerlinResourcesSearchSection variant="page" :page-size="24" />
</template>

<script setup lang="ts">
useHead({
  title: () => $t('berlin_resources_index_title'),
});
</script>
