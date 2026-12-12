<template>
  <div
    class="mt-10"
    :style="{ '--resources-map-top': `${filterBarHeight + 70 + 20}px` }"
  >
    <BerlinHomeContainer v-if="filtersHeadline">
      <component
        :is="variant === 'page' ? 'h1' : 'h2'"
        class="home-section-title mb-3!"
      >
        {{ filtersHeadline }}
      </component>
    </BerlinHomeContainer>

    <!-- Sticks below the 70px site header while scrolling through the results -->
    <div ref="filterBarEl" class="lg:sticky lg:top-[70px] z-10 bg-white py-3">
      <BerlinHomeContainer>
        <BerlinResourcesSearchFilters
          v-model:purposes="purposesValue"
          v-model:districts="districtsValue"
          v-model:accessibility="accessibilityStateValue"
          :purposes-options="purposesOptions"
          :districts-options="districtsOptions"
          :accessibility-state-options="accessibilityStateOptions"
          :query="state.searchQuery"
          variant="default"
          @change-query="onChangeQuery"
        />
      </BerlinHomeContainer>
    </div>

    <!-- Scroll target after a search (lands right below the sticky filter bar) -->
    <section
      :id="RESOURCES_ANCHOR_ID"
      class="flex flex-col gap-4"
      :class="variant === 'home' && 'pb-10 md:pb-16'"
    >
      <div
        class="bg-white transition-all"
        :class="[
          variant === 'home' ? 'pt-5' : 'py-6 md:py-8',
          state.loading && 'opacity-40',
        ]"
      >
        <div
          class="flex justify-between items-center gap-3.5 flex-wrap px-4 sm:px-6 mb-5"
        >
          <p
            class="flex items-center flex-wrap gap-2"
            :class="variant === 'home' ? 'text-base!' : 'text-2lg!'"
          >
            <span class="font-semibold text-black">
              {{
                state.pagination.total === 0
                  ? $t('berlin_none')
                  : state.pagination.total
              }}
              {{
                state.pagination.total === 1
                  ? $t('berlin_resources_result')
                  : purposesValue.length > 0 ||
                    districtsValue.length > 0 ||
                    accessibilityStateValue.length > 0 ||
                    activeSearchQuery
                  ? $t('berlin_resources_results')
                  : $t('berlin_resources_initialResults')
              }}
            </span>

            <template v-if="activeSearchQuery">
              {{ $t('berlin_with') }}

              <span
                class="ml-1.5 font-semibold text-black inline-flex items-center mx-2 bg-very-bright-gray px-1.5 py-0.5 rounded"
              >
                „{{ activeSearchQuery }}“
              </span>
            </template>

            <template
              v-if="
                purposesValue.length > 0 ||
                districtsValue.length > 0 ||
                accessibilityStateValue.length > 0
              "
            >
              <template v-if="activeSearchQuery">
                <span>&</span>
              </template>

              <template v-if="purposesValue.length > 0">
                <template v-if="!activeSearchQuery">
                  {{ $t('berlin_for') }}
                </template>

                <span
                  class="font-semibold text-black inline-flex items-center bg-very-bright-gray px-1.5 py-0.5 rounded"
                >
                  {{ purposesValue.join(', ') }}
                </span>
              </template>

              <template v-if="districtsValue.length > 0">
                {{ $t('berlin_in') }}
                <span
                  class="font-semibold text-black inline-flex items-center bg-very-bright-gray px-1.5 py-0.5 rounded"
                >
                  {{ districtsValue.join(', ') }}
                </span>
              </template>

              <template v-if="accessibilityStateValue.length > 0">
                <span>
                  {{
                    state.pagination.total === 1
                      ? $t('berlin_is')
                      : $t('berlin_are')
                  }}
                </span>
              </template>

              <template v-if="accessibilityStateValue.length > 0">
                <span
                  class="font-semibold text-black inline-flex items-center bg-very-bright-gray px-1.5 py-0.5 rounded"
                >
                  {{ accessibilityStateValue[0]?.label }}
                </span>
              </template>
            </template>
          </p>

          <template
            v-if="
              purposesValue.length > 0 ||
              districtsValue.length > 0 ||
              accessibilityStateValue.length > 0 ||
              state.searchQuery
            "
          >
            <UButton
              class="w-max"
              variant="outline"
              @click="
                purposesValue = [];
                districtsValue = [];
                accessibilityStateValue = [];
                setSearchQuery('');
                $router.push({ query: {} });
              "
            >
              {{ $t('berlin_resources_resetToInitialState') }}
            </UButton>
          </template>
        </div>

        <div class="resources-wrap mb-10">
          <BaseLeafletMap
            v-if="resourceMarkers.length > 0"
            v-slot="{ index }"
            :key="mapRefreshKey"
            :markers="resourceMarkers"
            :fit-bounds="true"
            :circle-radius="
              redactResourceLocation
                ? Number(config.public.randomLocationRadius)
                : 0
            "
            class-names="resources-map"
          >
            <div v-if="resourcesWithAddress[index]">
              <BaseResourceMapResourceMarker
                :resource="resourcesWithAddress[index]"
              />
            </div>
          </BaseLeafletMap>

          <aside v-else class="no-resources-map">
            <div class="flex flex-col items-center gap-3 px-6 text-center">
              <span class="text-lg text-neutral-500">
                {{ $t('berlin_map_noResultsForFilter') }}
              </span>
            </div>
          </aside>

          <div
            v-if="state.resources.length === 0"
            class="basis-full md:basis-2/3 xl:basis-2/3 grid grid-flow-row gap-x-5 gap-y-8 text-neutral-600 content-start grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
          >
            <BerlinResourcesListEmpty />
          </div>

          <div v-else class="resources-card-grid">
            <BerlinResourceCard
              v-for="resource in state.resources"
              :key="resource.id"
              :resource="resource"
            />
          </div>
        </div>

        <BerlinResourcesSearchPagination
          :state="state"
          :set-page="setPageAndScroll"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type {
  AccessibilityState,
  BerlinResourceType,
  District,
  Purpose,
  Resource,
} from '@depot/shared';
import {
  getAccessibilityText,
  getResourceType,
  ResourceTypeComponent,
} from '@depot/shared';
import { debounce } from 'lodash-es';
import type { Marker } from '~/base/models/map';
import type { AccessibilityStateOption } from './resources-search-filters.vue';

const props = withDefaults(
  defineProps<{
    /** "page": full search page with header, "home": section on the homepage */
    variant?: 'page' | 'home';
    /** Headline above the filters (variant "home") */
    headline?: string | null;
    /** Resources per page of the card list (the map always shows all matches) */
    pageSize?: number;
  }>(),
  { variant: 'page', headline: null, pageSize: 12 }
);

const { find } = useStrapi();

const pageHeader =
  props.variant === 'page' ? await useResourcesSearchPageHeader() : null;

// Homepage: headline of the Strapi section. Search page: headline of the
// editable page header, with a translated fallback.
const { t } = useI18n();
const filtersHeadline = computed(
  () =>
    props.headline ??
    (props.variant === 'page'
      ? pageHeader?.headline ?? t('berlin_resources_index_headline')
      : null)
);

const config = useRuntimeConfig();
const route = useRoute();

// Parse initial page from URL query parameter
const initialPage = computed(() => {
  const pageParam = route.query.page;
  if (typeof pageParam === 'string') {
    const parsed = parseInt(pageParam, 10);
    return isNaN(parsed) || parsed < 1 ? 1 : parsed;
  }
  return 1;
});

const districtsResponse = await find<District>('districts', {
  sort: ['name:asc'],
});

const districtsOptions = ref(
  districtsResponse.data?.map((district: District) => district.name) || []
);

const districtsValue = ref<string[]>([]);

const purposesResponse = await find<Purpose>('purposes', {
  sort: ['title:asc'],
});

const purposesOptions = ref(
  purposesResponse.data?.map((purpose: Purpose) => purpose.title) || []
);

const purposesValue = ref<string[]>([]);

// Parse initial filter values from URL (using names/titles)
const initialPurposeTitles = route.query.purposes
  ? String(route.query.purposes).split(',')
  : [];
const initialDistrictNames = route.query.districts
  ? String(route.query.districts).split(',')
  : [];
const initialAccessibilityStates = route.query.accessibility
  ? (String(route.query.accessibility).split(',') as AccessibilityState[])
  : [];

// Find initial filter objects by name/title
const initialPurposes =
  purposesResponse.data?.filter((p) =>
    initialPurposeTitles.includes(p.title)
  ) || [];
const initialDistricts =
  districtsResponse.data?.filter((d) =>
    initialDistrictNames.includes(d.name)
  ) || [];

// Set UI filter values from URL
if (initialPurposes.length > 0) {
  purposesValue.value = initialPurposes.map((p) => p.title);
}
if (initialDistricts.length > 0) {
  districtsValue.value = initialDistricts.map((d) => d.name);
}

const accessibilityStateOptions = ref<AccessibilityStateOption[]>([
  { label: getAccessibilityText('accessible') ?? '', value: 'accessible' },
  {
    label: getAccessibilityText('partly_accessible') ?? '',
    value: 'partly_accessible',
  },
  // {
  //   label: getAccessibilityText('not_accessible') ?? '',
  //   value: 'not_accessible',
  // },
]);

const accessibilityStateValue = ref<AccessibilityStateOption[]>([]);

// Set UI accessibility filter value from URL
if (initialAccessibilityStates.length > 0) {
  accessibilityStateValue.value = accessibilityStateOptions.value.filter(
    (opt) => initialAccessibilityStates.includes(opt.value)
  );
}

const redactResourceLocation = computed(() => {
  if (resources.length === 0) return false;
  const resource = resources[0] as Resource;

  return (
    resource.address != null &&
    typeof resource.address.longitude === 'undefined' &&
    typeof resource.address.obfuscatedLongitude !== 'undefined'
  );
});

// When accessibility filter is set, we need to fetch all resources and filter client-side
const needsClientSideAccessibilityFilter =
  initialAccessibilityStates.length > 0;

const resourcesResponse = await find<Resource>('resources', {
  populate: [
    'purposes',
    'district',
    'prices',
    'images',
    'resourceTypes',
    'address',
    // @ts-expect-errors – nested populate
    'attributes.attribute',
  ],
  filters: {
    purposes:
      initialPurposes.length > 0
        ? { id: { $in: initialPurposes.map((p) => p.id) } }
        : undefined,
    district:
      initialDistricts.length > 0
        ? { id: { $in: initialDistricts.map((d) => d.id) } }
        : undefined,
  } as Record<string, unknown>,
  pagination: needsClientSideAccessibilityFilter
    ? {
        page: 1,
        pageSize: 1000,
        withCount: true,
      }
    : {
        page: initialPage.value,
        pageSize: props.pageSize,
        withCount: true,
      },
  sort: ['isPinned:desc', 'title:asc'],
});

// Apply client-side accessibility filter if needed
let resources = resourcesResponse.data;
let paginationMeta = resourcesResponse.meta?.pagination;

if (needsClientSideAccessibilityFilter && resources) {
  // Filter by accessibility state
  const filteredResources = resources.filter((resource) => {
    const berlinResourceType = getResourceType(
      resource.resourceTypes ?? [],
      ResourceTypeComponent.BERLIN_RESOURCE_TYPE
    ) as BerlinResourceType | undefined;

    return (
      berlinResourceType &&
      initialAccessibilityStates.includes(berlinResourceType.accessibilityState)
    );
  });

  // Client-side pagination
  const total = filteredResources.length;
  const pageSize = props.pageSize;
  const pageCount = Math.ceil(total / pageSize) || 1;
  const page = Math.min(initialPage.value, pageCount);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  resources = filteredResources.slice(startIndex, endIndex);
  paginationMeta = {
    page,
    pageSize,
    pageCount,
    total,
  };
}

const {
  state,
  mapResources,
  activeSearchQuery,
  setPage,
  setSearchQuery,
  setSelectedPurposes,
  setSelectedDistricts,
  setSelectedAccessibilityStates,
} = await useResourcesSearch(
  resources,
  props.pageSize,
  paginationMeta,
  ['isPinned:desc', 'title:asc'],
  (paginationMeta && 'page' in paginationMeta ? paginationMeta.page : null) ??
    initialPage.value,
  true, // Enable URL syncing
  {
    purposes: initialPurposes.length > 0 ? initialPurposes : null,
    districts: initialDistricts.length > 0 ? initialDistricts : null,
    accessibilityStates:
      initialAccessibilityStates.length > 0 ? initialAccessibilityStates : null,
  }
);

const { scrollToResources: scrollToAnchor } = useScrollToResources();

// Height of the sticky site header (see `lg:top-[70px]` on the filter bar)
const SITE_HEADER_HEIGHT = 70;

// Puts the results (count and active search) right below the header and,
// from lg up, below the sticky filter bar.
const scrollToResources = () =>
  scrollToAnchor(SITE_HEADER_HEIGHT + filterBarHeight.value);

const setPageAndScroll = async (page: number) => {
  await setPage(page);
  scrollToResources();
};

const debouncedSetQuery = debounce((value: string) => {
  setSearchQuery(value);

  // Only while the filter bar is sticky (lg up): below that, scrolling to the
  // results would move the search input out of view while typing.
  if (filterBarHeight.value > 0) {
    scrollToResources();
  }
}, 150);

const onChangeQuery = (value: string) => {
  debouncedSetQuery(value);
};

// Watch for filter changes and update the search
watch(
  [purposesValue, districtsValue, accessibilityStateValue],
  async () => {
    // Convert purpose names back to purpose objects
    const selectedPurposeObjects =
      purposesResponse.data?.filter((purpose) =>
        purposesValue.value.includes(purpose.title)
      ) || [];

    // Convert district names back to district objects
    const selectedDistrictObjects =
      districtsResponse.data?.filter((district) =>
        districtsValue.value.includes(district.name)
      ) || [];

    // Update all filters without URL update first (to batch state changes)
    await setSelectedPurposes(
      selectedPurposeObjects.length > 0 ? selectedPurposeObjects : null,
      false
    );

    await setSelectedDistricts(
      selectedDistrictObjects.length > 0 ? selectedDistrictObjects : null,
      false
    );

    // Last one triggers URL update with all filters combined
    await setSelectedAccessibilityStates(
      accessibilityStateValue.value.length > 0
        ? accessibilityStateValue.value.map((item) => item.value)
        : null,
      true // This will update URL with all current filter state
    );

    scrollToResources();
  },
  { deep: true }
);

// Watch for URL query changes (browser back/forward navigation)
watch(
  () => route.query.page,
  (newPage) => {
    const page = newPage ? parseInt(newPage as string) : 1;
    if (!isNaN(page) && page >= 1 && page !== state.value.pagination.page) {
      setPage(page, false); // Don't update URL again to avoid loop
    }
  }
);

// Watch for URL filter changes (browser back/forward navigation)
watch(
  () => [
    route.query.purposes,
    route.query.districts,
    route.query.accessibility,
  ],

  async (newFilters, oldFilters) => {
    // Only update if filters actually changed (not just page change)
    if (
      newFilters[0] === oldFilters?.[0] &&
      newFilters[1] === oldFilters?.[1] &&
      newFilters[2] === oldFilters?.[2]
    ) {
      return;
    }

    // Parse filter names/titles from URL
    const purposeTitles = route.query.purposes
      ? String(route.query.purposes).split(',')
      : [];

    const districtNames = route.query.districts
      ? String(route.query.districts).split(',')
      : [];

    const accessibilityStates = route.query.accessibility
      ? (String(route.query.accessibility).split(',') as AccessibilityState[])
      : [];

    // Find filter objects by name/title
    const purposes =
      purposesResponse.data?.filter((p) => purposeTitles.includes(p.title)) ||
      [];

    const districts =
      districtsResponse.data?.filter((d) => districtNames.includes(d.name)) ||
      [];

    // Update UI filter values
    purposesValue.value = purposes.map((p) => p.title);
    districtsValue.value = districts.map((d) => d.name);
    accessibilityStateValue.value = accessibilityStateOptions.value.filter(
      (opt) => accessibilityStates.includes(opt.value)
    );

    // Update state without triggering URL update
    await setSelectedPurposes(purposes.length > 0 ? purposes : null, false);
    await setSelectedDistricts(districts.length > 0 ? districts : null, false);
    await setSelectedAccessibilityStates(
      accessibilityStates.length > 0 ? accessibilityStates : null,
      false
    );
  },
  { deep: true }
);

// The map sticks below the site header and the sticky filter bar, so it needs
// the bar's height (changes with the viewport and once web fonts load).
const filterBarEl = ref<HTMLElement | null>(null);
const filterBarHeight = ref(0);
let filterBarObserver: ResizeObserver | undefined;

onMounted(() => {
  const el = filterBarEl.value;
  if (!el) return;

  filterBarObserver = new ResizeObserver(() => {
    // The bar is only sticky from `lg` up; below that the map keeps its default offset
    const isSticky = getComputedStyle(el).position === 'sticky';
    filterBarHeight.value = isSticky ? el.offsetHeight : 0;
  });
  filterBarObserver.observe(el);
});

onBeforeUnmount(() => filterBarObserver?.disconnect());

const mapRefreshKey = computed(() => {
  // Create a string unique to the current set of map resources. Pagination is
  // deliberately not part of it: the map shows all filtered resources and must
  // not re-center when paging through the list.
  return mapResources.value.map((r) => r.id).join('-');
});

const resourceHasCoordinates = (resource: Resource): boolean => {
  if (!resource.address) return false;
  return redactResourceLocation.value
    ? !!(
        resource.address.obfuscatedLatitude &&
        resource.address.obfuscatedLongitude
      )
    : !!(resource.address.latitude && resource.address.longitude);
};

// The map is independent of the pagination: it shows every resource matching
// the current filters.
const resourcesWithAddress = computed(() =>
  (mapResources.value as readonly Resource[]).filter(resourceHasCoordinates)
);

const resourceMarkers = computed(() =>
  resourcesWithAddress.value.map(
    (resource) =>
      ({
        title: resource.title,
        point: [
          redactResourceLocation.value
            ? resource.address!.obfuscatedLatitude!
            : resource.address!.latitude!,
          redactResourceLocation.value
            ? resource.address!.obfuscatedLongitude!
            : resource.address!.longitude!,
        ],
      } satisfies Marker)
  )
);
</script>
