<script lang="ts" setup>
import type { SearchResult } from "~/types/chat.type";
import { useMediaQuery } from "@vueuse/core";
import { ChevronsUpDown, Link } from "lucide-vue-next";

const props = defineProps<{
  mid: string;
  results: SearchResult[];
}>();

const isMobile = useMediaQuery("(max-width: 768px)");
const isLarge = useMediaQuery("(min-width: 1024px)");

// 使用 Map 存储每个消息的展开状态
const openStates = ref(new Map<string, boolean>());

// 计算属性获取当前消息的展开状态
const isOpen = computed({
  get: () => openStates.value.get(props.mid) ?? false,
  set: (value) => {
    openStates.value.set(props.mid, value);
  },
});

// 根据屏幕尺寸确定显示数量
const displayCount = computed(() => {
  if (isLarge.value) {
    return 4;
  }
  if (!isMobile.value) {
    return 3;
  }
  return 2; // default/mobile
});

// 组件卸载时清理该消息的状态
onBeforeUnmount(() => {
  openStates.value.delete(props.mid);
});
</script>

<template>
  <Collapsible v-model:open="isOpen" class="w-full space-y-2">
    <div class="flex items-center justify-between space-x-4">
      <h4 class="text-lg font-semibold flex items-center gap-2">
        <Link class="size-4" />
        {{ $t("search.search.source") }}
      </h4>
      <CollapsibleTrigger as-child>
        <Button variant="ghost" size="icon">
          <ChevronsUpDown class="size-4" />
        </Button>
      </CollapsibleTrigger>
    </div>
    <div class="text-sm grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
      <SearchResultCard
        v-for="(result, idx) in results.slice(0, displayCount)"
        :key="result.link"
        :result="result"
        :idx="idx"
      />
    </div>
    <CollapsibleContent>
      <div class="text-sm grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
        <SearchResultCard
          v-for="(result, idx) in results.slice(displayCount)"
          :key="result.link"
          :result="result"
          :idx="idx + displayCount"
        />
      </div>
    </CollapsibleContent>
  </Collapsible>
</template>
