import { getAllowRegistration, setAllowRegistration } from '../../_utils/settings.js';

export async function onRequestGet({ env }) {
  const allowRegistration = await getAllowRegistration(env.DB);
  return Response.json({ allowRegistration });
}

export async function onRequestPut({ request, env }) {
  const body = await request.json().catch(() => ({}));
  if (typeof body.allowRegistration !== 'boolean') {
    return Response.json({ error: 'allowRegistration boolean is required.' }, { status: 400 });
  }
  await setAllowRegistration(env.DB, body.allowRegistration);
  return Response.json({ allowRegistration: body.allowRegistration });
}
