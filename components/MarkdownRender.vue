<script lang="ts" setup>
const props = defineProps<{
  content: string;
}>();

const { render } = useMarkdown();
</script>

<template>
  <div
    class="prose prose-stone max-w-4xl text-justify dark:prose-invert"
    v-html="render(props.content)"
  />
</template>
