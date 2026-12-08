<template>
  <div
    class="text-xl grid gap-4"
    :class="
      variant === 'outline'
        ? 'sm:grid-cols-2 lg:grid-cols-4 gap-3'
        : 'sm:relative sm:z-10 mt-auto sm:grid-cols-[repeat(2,minmax(260px,1fr))] max-w-[720px]'
    "
  >
    <BerlinResourcesSearchFilterDropdown
      v-model="purposes"
      :items="purposesOptions"
      :multiple="false"
      :variant="variant"
      :class="variant === 'default' && 'bg-[#F7BBCB]'"
      :bg-color="variant === 'default' ? '#F7BBCB' : '#FFFFFF'"
      placeholder="Was hast du vor?"
    />
    <BerlinResourcesSearchFilterDropdown
      v-model="districts"
      :items="districtsOptions"
      :multiple="true"
      :variant="variant"
      :class="variant === 'default' && 'bg-[#BAB0D8]'"
      :bg-color="variant === 'default' ? '#BAB0D8' : '#FFFFFF'"
      placeholder="Bezirk"
    />
    <BerlinResourcesSearchInput
      class="order-last sm:order-none box-content"
      :class="variant === 'outline' && 'lg:order-none'"
      :query="query"
      :variant="variant"
      @change-query="$emit('change-query', $event)"
    />
    <BerlinResourcesSearchFilterDropdown
      v-model="accessibility"
      :items="accessibilityStateOptions"
      :multiple="false"
      :variant="variant"
      :class="variant === 'default' && 'bg-[#95DAFC]'"
      :bg-color="variant === 'default' ? '#95DAFC' : '#FFFFFF'"
      placeholder="Barriereangaben"
    />
  </div>
</template>

<script setup lang="ts">
import type { AccessibilityState } from '@depot/shared';

export type AccessibilityStateOption = {
  label: string;
  value: AccessibilityState;
};

withDefaults(
  defineProps<{
    purposesOptions: string[];
    districtsOptions: string[];
    accessibilityStateOptions: AccessibilityStateOption[];
    query: string;
    /** "default": colored fields in the page header, "outline": white fields */
    variant?: 'default' | 'outline';
  }>(),
  { variant: 'default' }
);

defineEmits<{
  (e: 'change-query', value: string): void;
}>();

const purposes = defineModel<string[]>('purposes', { required: true });
const districts = defineModel<string[]>('districts', { required: true });
const accessibility = defineModel<AccessibilityStateOption[]>('accessibility', {
  required: true,
});
</script>
