<script setup lang="ts">
import { ArrowRight, Loader2 } from "lucide-vue-next";
import { ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";

const router = useRouter();

const searchLoading = ref(false);
const searchQuery = ref("");
const suggestedQueries = [
  "什么是大语言模型？",
  "RAG技术是什么？",
  "向量数据库的应用场景",
  "如何提高LLM的性能？",
  "Embedding的原理是什么？",
];

// // 文档上传相关状态
// const uploadText = ref("");
// const isUploading = ref(false);
// const uploadStatus = ref("");
// const uploadFile = ref<File | null>(null);

async function handleSearch() {
  searchLoading.value = true;

  try {
    const query = searchQuery.value.trim();
    if (!query) {
      toast.error("请输入搜索内容", {
        description: "搜索内容不能为空",
      });
      return;
    }

    // 创建搜索记录
    const { error, data } = await useFetch("/api/search/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    if (!error.value || data.value === null) {
      toast.dismiss("search-loading");
      toast.error("搜索失败", {
        description: "创建搜索记录失败，请稍后重试",
      });
      throw new Error("创建搜索记录失败");
    }

    // 跳转到搜索详情页
    router.push({
      path: `/search/${data.value.search_id}`,
      query: { query },
    });
  } catch (error) {
    toast.dismiss("search-loading");
    if (error instanceof TypeError) {
      toast.error("网络错误", {
        description: "网络错误，请检查网络后重试！",
        action: {
          label: "重试",
          onClick: () => handleSearch(),
        },
      });
    } else {
      toast.error("未知错误", {
        description: "发生了未知错误，请稍后重试或向我们反馈。",
        action: {
          label: "反馈",
          onClick: () => console.error(error),
        },
      });
    }
  } finally {
    searchLoading.value = false;
  }
}

async function handleSuggestionClick(query: string) {
  searchQuery.value = query;
  await handleSearch();
}

// // 处理文本文档添加
// async function handleTextSubmit() {
//   if (!uploadText.value.trim()) {
//     uploadStatus.value = "请输入文档内容";
//     return;
//   }

//   isUploading.value = true;
//   uploadStatus.value = "正在添加文档...";

//   try {
//     const response = await fetch("http://localhost:8000/api/documents/add", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         texts: [uploadText.value.trim()],
//         metadata: [{ source: "manual_input" }],
//       }),
//     });

//     const result = await response.json();
//     if (result.status === "success") {
//       uploadStatus.value = "文档添加成功";
//       uploadText.value = "";
//     } else {
//       uploadStatus.value = `添加失败: ${result.message}`;
//     }
//   } catch (error) {
//     console.error("添加文档失败:", error);
//     uploadStatus.value = "添加文档失败，请重试";
//   } finally {
//     isUploading.value = false;
//   }
// }

// // 处理文件上传
// async function handleFileUpload(event: Event) {
//   const input = event.target as HTMLInputElement;
//   if (!input.files?.length) return;

//   const file = input.files[0];
//   uploadFile.value = file;
// }

// async function submitFile() {
//   if (!uploadFile.value) {
//     uploadStatus.value = "请选择文件";
//     return;
//   }

//   isUploading.value = true;
//   uploadStatus.value = "正在上传文件...";

//   const formData = new FormData();
//   formData.append("file", uploadFile.value);

//   try {
//     const response = await fetch("http://localhost:8000/api/documents/upload", {
//       method: "POST",
//       body: formData,
//     });

//     const result = await response.json();
//     if (result.status === "success") {
//       uploadStatus.value = "文件上传成功";
//       uploadFile.value = null;
//       // 重置文件输入
//       const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
//       if (fileInput) fileInput.value = "";
//     } else {
//       uploadStatus.value = `上传失败: ${result.message}`;
//     }
//   } catch (error) {
//     console.error("上传文件失败:", error);
//     uploadStatus.value = "上传文件失败，请重试";
//   } finally {
//     isUploading.value = false;
//   }
// }
</script>

<template>
  <div class="min-h-full">
    <div class="container mx-auto max-w-3xl px-4 py-16">
      <!-- 搜索区域 -->
      <div class="mb-12">
        <h1 class="mb-2 text-4xl font-bold">
          <span class="bg-gradient-to-br from-primary/80 to-white bg-clip-text text-transparent">
            Hi there, Hu.Sir
          </span>
        </h1>
        <p class="text-lg text-gray-400">
          What would like to know?
        </p>
      </div>

      <div class="mx-auto mb-16">
        <div class="flex w-full flex-row rounded-lg border-2 border-gray-200 p-2 shadow-md">
          <Textarea
            v-model="searchQuery"
            placeholder="Tell us a little bit about yourself"
            class="no-scrollbar h-fit max-h-32 min-h-24 resize-none border-none focus-visible:ring-transparent focus-visible:ring-offset-0"
            @keyup.enter="handleSearch"
          />
          <Button
            v-show="searchQuery.trim()"
            size="icon"
            :disabled="searchLoading"
            @click="handleSearch"
          >
            <ArrowRight v-if="!searchLoading" class="h-5 w-5" />
            <Loader2 v-else class="h-5 w-5 animate-spin" />
          </Button>
        </div>

        <div class="mt-8">
          <h2 class="mb-4 text-lg font-semibold text-gray-700">
            热门问题
          </h2>
          <div class="flex flex-wrap gap-3">
            <button
              v-for="query in suggestedQueries"
              :key="query"
              class="rounded-full border border-gray-200 bg-white px-4 py-2 text-gray-600 transition-all hover:border-gray-300 hover:bg-gray-50"
              @click="handleSuggestionClick(query)"
            >
              {{ query }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
