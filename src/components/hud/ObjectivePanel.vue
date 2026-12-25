<script setup>
import { computed } from 'vue';
import { levelStore } from '@/stores/levelStore.js';
import Level01ObjectivePanel from './objective/Level01ObjectivePanel.vue';
import Level02ObjectivePanel from './objective/Level02ObjectivePanel.vue';
import Level03ObjectivePanel from './objective/Level03ObjectivePanel.vue';

const activeObjectiveComponent = computed(() => {
  if (levelStore.currentLevelId === 'level-03') {
    return Level03ObjectivePanel;
  }
  if (levelStore.currentLevelId === 'level-02') {
    return Level02ObjectivePanel;
  }
  return Level01ObjectivePanel;
});
</script>

<template>
  <component :is="activeObjectiveComponent" />
</template>
