export async function onRequestGet({ data }) {
  return Response.json({
    user: data.user,
    impersonatedBy: data.impersonator
      ? {
          id: data.impersonator.id,
          username: data.impersonator.username,
          full_name: data.impersonator.full_name || '',
        }
      : null,
  });
}
