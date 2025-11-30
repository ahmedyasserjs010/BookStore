export const template = (code, firstName, subject) => `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f4f4f4;
      direction: rtl;
      text-align: right;
    }
    .email-container {
      max-width: 600px;
      margin: 20px auto;
      background-color: #ffffff;
      border: 1px solid #dddddd;
      border-radius: 8px;
      overflow: hidden;
    }
    .email-header {
      background-color: #ff8000;
      color: #ffffff;
      text-align: center;
      padding: 20px;
    }
    .email-header h1 {
      margin: 0;
      font-size: 24px;
    }
    .email-body {
      padding: 20px;
      color: #333333;
      line-height: 1.8;
    }
    .email-body h2 {
      margin-top: 0;
      color: #ff6800;
    }
    .activation-button {
      display: inline-block;
      background-color: #ff7000;
      color: #ffffff !important;
      text-decoration: none;
      padding: 12px 25px;
      border-radius: 6px;
      font-size: 18px;
      margin: 20px 0;
    }
    .activation-button:hover {
      background-color: #ff700090;
    }
    .email-footer {
      text-align: center;
      padding: 15px;
      background-color: #f4f4f4;
      font-size: 14px;
      color: #777777;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="email-header">
      <h1>${subject}</h1>
    </div>
    <div class="email-body">
      <h2>مرحبًا ${firstName} العزيز،</h2>
      <p>
        نشكرك على إنشاء حسابك في متجر <strong>التحف والهدايا الراقية</strong>. لإتمام عملية التسجيل
        وتفعيل حسابك، يُرجى استخدام رمز التفعيل الموضح أدناه:
      </p>

      <h2 class="activation-button">${code}</h2>

      <p>
        إذا لم تقم بإنشاء هذا الحساب، يمكنك تجاهل هذه الرسالة بأمان.
      </p>

      <p>
        مع أطيب التحيات،<br />
        فريق متجر التحف والهدايا الراقية
      </p>
    </div>
  </div>
</body>
</html>`;
