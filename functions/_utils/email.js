export async function sendVerificationEmail(env, toEmail, code) {
  if (!env.BREVO_API_KEY || !env.EMAIL_FROM) {
    throw new Error('后端未配置 BREVO_API_KEY 或 EMAIL_FROM 环境变量');
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      'accept': 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: 'ParallelLearn',
        email: env.EMAIL_FROM,
      },
      to: [{ email: toEmail }],
      subject: `[ParallelLearn] 您的验证码：${code}`,
      htmlContent: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:20px;border:1px solid #dee2e6;border-radius:6px;">
          <h3 style="color:#212529;margin-top:0;">ParallelLearn 邮箱验证</h3>
          <p>您的 6 位注册验证码为：</p>
          <div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#0d6efd;margin:16px 0;">${code}</div>
          <p style="color:#6c757d;font-size:13px;">验证码 10 分钟内有效。如非本人操作请忽略此邮件。</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Brevo 发信失败 (${res.status}): ${errText}`);
  }
}

function escapeHtmlEmail(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildNotificationEmailHtml({
  origin = '',
  title = '',
  bodyText = '',
  actionUrl = '',
  actionLabel = 'You can review the assessment here',
  settingsUrl = '',
} = {}) {
  const base = String(origin || '').replace(/\/+$/, '');
  const resolvedAction = actionUrl
    ? (/^https?:\/\//i.test(actionUrl) ? actionUrl : `${base}${actionUrl.startsWith('/') ? '' : '/'}${actionUrl}`)
    : `${base}/dashboard.html`;
  const resolvedSettings = settingsUrl || `${base}/settings.html#notifications`;

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:560px;margin:24px auto;padding:28px 24px;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;color:#1e293b;">
      ${title ? `<h3 style="margin:0 0 14px 0;font-size:17px;font-weight:600;color:#0f172a;">${escapeHtmlEmail(title)}</h3>` : ''}
      <p style="margin:0 0 24px 0;font-size:14px;line-height:1.6;white-space:pre-line;color:#334155;">${escapeHtmlEmail(bodyText)}</p>
      <div style="text-align:center;margin:24px 0 18px 0;">
        <span style="display:inline-block;font-size:18px;font-weight:700;letter-spacing:0.5px;color:#0d6efd;">ParallelLearn</span>
      </div>
      <div style="text-align:center;font-size:13px;color:#64748b;border-top:1px solid #f1f5f9;padding-top:14px;">
        <a href="${escapeHtmlEmail(resolvedAction)}" style="color:#0a58ca;text-decoration:underline;">${escapeHtmlEmail(actionLabel)}</a>
        <span style="margin:0 8px;color:#cbd5e1;">|</span>
        <a href="${escapeHtmlEmail(resolvedSettings)}" style="color:#0a58ca;text-decoration:underline;">Update your notification settings</a>
      </div>
    </div>
  `;
}

export async function sendNotificationEmail(env, toEmail, subject, htmlContent) {
  if (!env.BREVO_API_KEY || !env.EMAIL_FROM || !toEmail) return false;
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        'accept': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'ParallelLearn', email: env.EMAIL_FROM },
        to: [{ email: toEmail }],
        subject,
        htmlContent,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
