export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  return { search_id: `${Date.now().toString()}`, body };
});
