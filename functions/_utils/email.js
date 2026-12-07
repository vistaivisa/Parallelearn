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
