// @ts-expect-error no declaration file
import markdownItKatex from "@iktakahiro/markdown-it-katex";
import hljs from "highlight.js";
import markdownit from "markdown-it";

const md = markdownit({
  typographer: true,
  linkify: true,
  highlight: (str, lang) => {
    if (lang && hljs.getLanguage(lang)) {
      return `<pre class="hljs"><code>${hljs.highlight(str, { language: lang }).value}</code></pre>`;
    }
    return `<pre class="hljs"><code class="language-${lang}">${str}</code></pre>`;
  },
}).use(markdownItKatex);

export function useMarkdown() {
  useHead({
    link: [
      {
        rel: "stylesheet",
        href: "http://cdn.jsdelivr.net/npm/katex/dist/katex.min.css",
      },
    ],
  });

  function render(content: string) {
    return md.render(content);
  }

  return {
    render,
  };
}
