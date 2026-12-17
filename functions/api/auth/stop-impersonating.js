import { signJWT } from '../../_utils/crypto.js';

export async function onRequestPost({ request, env, data }) {
  const admin = data.impersonator;
  if (!admin || admin.role !== 'admin' || admin.is_banned === 1) {
    return Response.json({ error: 'Not currently viewing as another user.' }, { status: 400 });
  }

  const token = await signJWT({ uid: admin.id }, env.JWT_SECRET, 86400 * 7);
  const isHttps = new URL(request.url).protocol === 'https:';
  const secureFlag = isHttps ? ' Secure;' : '';

  return Response.json(
    {
      ok: true,
      user: {
        id: admin.id,
        username: admin.username,
        role: admin.role,
      },
    },
    {
      headers: {
        'Set-Cookie': `pl_token=${token}; Path=/; HttpOnly;${secureFlag} SameSite=Lax; Max-Age=604800`,
      },
    }
  );
}
