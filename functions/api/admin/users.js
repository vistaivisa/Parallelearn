export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    'SELECT id, username, email, role, is_banned, created_at FROM users ORDER BY id DESC'
  ).all();
  return Response.json({ users: results });
}

export async function onRequestPatch({ request, env, data }) {
  const { user_id, role, is_banned } = await request.json();

  // 防止管理员误封禁或误降级自己导致平台失控
  if (user_id === data.user.id && (is_banned === 1 || (role && role !== 'admin'))) {
    return Response.json({ error: '不能对自己执行封禁或降级操作' }, { status: 400 });
  }

  await env.DB.prepare(`
    UPDATE users
    SET role = COALESCE(?, role),
        is_banned = COALESCE(?, is_banned),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(role ?? null, is_banned ?? null, user_id).run();

  return Response.json({ message: '用户状态已更新' });
}
