export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  return { search_id: "1234567890", body };
});
