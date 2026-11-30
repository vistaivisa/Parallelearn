/**
 * 判断用户是否有权管理（编辑、删除、修改白名单）某条内容
 */
export function canManageContent(user, content) {
  return user.role === 'admin' || content.author_id === user.id;
}

/**
 * 判断用户是否有权读取某条内容（支持白名单查询）
 */
export async function canReadContent(db, user, content) {
  if (user.role === 'admin') return true;
  if (content.author_id === user.id) return true;

  // Beta 用户可看所有已发布和测试中的内容
  if (user.role === 'beta') {
    return ['published', 'testing'].includes(content.status);
  }

  // 普通用户仅能看已发布且公开/被显式授权的内容
  if (content.status !== 'published') return false;
  if (content.visibility === 'public') return true;

  if (content.visibility === 'shared') {
    const perm = await db
      .prepare('SELECT 1 FROM content_permissions WHERE content_id = ? AND user_id = ?')
      .bind(content.id, user.id)
      .first();
    return Boolean(perm);
  }

  return false;
}
