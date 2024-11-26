<script lang="ts" setup>
const props = defineProps<{
  content: string;
}>();

const { render } = useMarkdown();
</script>

<template>
  <div v-html="render(props.content)" />
</template>
