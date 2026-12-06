import { getAllowRegistration } from '../../_utils/settings.js';

export async function onRequestGet({ env }) {
  const allowRegistration = await getAllowRegistration(env.DB);
  return Response.json({ allowRegistration });
}
