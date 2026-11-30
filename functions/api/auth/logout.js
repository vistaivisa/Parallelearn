export async function onRequestPost() {
  return Response.json(
    { message: '已退出登录' },
    { headers: { 'Set-Cookie': 'pl_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' } }
  );
}
