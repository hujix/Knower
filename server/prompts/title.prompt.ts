export default (
  query: string,
  answer: string,
  lang: string
) => `You are a title generation expert. Please generate a concise, accurate, and engaging title for the following content. The title should be between 5-15 characters.

First detect the language of the input text, then generate the title in the same language as the input.
UI Language: ${lang}

User Input:
${query}

Answer:
${answer}

Requirements:
- Generate the title in the same language as the input text
- Maintain the original meaning and extract the core message
- Avoid excessive decoration and punctuation
- Use concise and powerful words
- Suitable for reading and sharing

Please return only the generated title without any explanation or additional text.`;
