import { sendVerificationEmail } from '../../_utils/email.js';

function generate6DigitCode() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, '0');
}

export async function onRequestPost({ request, env }) {
  const { email, purpose = 'register' } = await request.json();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  // 可选：如果你只想允许特定学校邮箱注册，取消下面 3 行注释
  // if (!cleanEmail.endsWith('@student.ubc.ca') && !cleanEmail.endsWith('@ubc.ca')) {
  //   return Response.json({ error: '仅限使用 UBC 学校邮箱注册' }, { status: 403 });
  // }

  if (purpose === 'register') {
    const exists = await env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(cleanEmail).first();
    if (exists) {
      return Response.json({ error: 'This email is already registered.' }, { status: 409 });
    }
  } else if (purpose === 'reset') {
    const exists = await env.DB.prepare('SELECT 1 FROM users WHERE LOWER(email) = ?').bind(cleanEmail).first();
    if (!exists) {
      return Response.json({ error: 'No account found with that email address.' }, { status: 404 });
    }
  }

  const now = Math.floor(Date.now() / 1000);
  // 60 秒冷却检查（10 分钟有效期 600s - 60s = 540s）
  const recent = await env.DB.prepare(
    'SELECT 1 FROM email_codes WHERE email = ? AND purpose = ? AND expires_at > ?'
  ).bind(cleanEmail, purpose, now + 540).first();

  if (recent) {
    return Response.json({ error: 'Too many requests. Please wait 60 seconds before trying again.' }, { status: 429 });
  }

  const code = generate6DigitCode();
  await env.DB.prepare(
    'INSERT INTO email_codes (email, code, purpose, expires_at) VALUES (?, ?, ?, ?)'
  ).bind(cleanEmail, code, purpose, now + 600).run();

  try {
    await sendVerificationEmail(env, cleanEmail, code);
    return Response.json({ message: 'Verification code sent. Please check your inbox.' });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 502 });
  }
}
