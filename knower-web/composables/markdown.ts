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
});

export function useMarkdown() {
  function render(content: string) {
    return md.render(content);
  }

  return {
    render,
  };
}
