# Worker يخبّي مفتاح Gemini (Cloudflare، مجاني)

الموقع على GitHub Pages بيكلم الـ Worker، والـ Worker هو اللي بيحط المفتاح ويكلم Google. المفتاح محفوظ كـ Secret ومبيظهرش في الموقع ولا في الـ repo.

## الخطوات
1. أنشئ حساب مجاني على https://dash.cloudflare.com (من غير بطاقة).
2. **Workers & Pages** ← **Create** ← **Create Worker** ← سمّيه `mozaker-proxy` ← Deploy.
3. **Edit code** ← امسح الكود وحط محتوى `worker/index.js` ← Deploy.
4. **Settings → Variables and Secrets**:
   - Secret: `GEMINI_API_KEY` = مفتاحك.
   - Variable: `ALLOWED_ORIGINS` = `https://ka2410.github.io`
   - Variable: `RATE_LIMIT` = `15`
5. انسخ رابط الـ Worker (مثال `https://mozaker-proxy.xxx.workers.dev`).
6. في GitHub: **Settings → Secrets and variables → Actions → Variables** ← New repository variable:
   `PROXY_URL` = `https://mozaker-proxy.xxx.workers.dev/v1beta`
7. شغّل workflow **Deploy Pages** تاني (أو اعمل push).

## بدل الـ dashboard (CLI)
```bash
cd worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

## حدود لازم تعرفها
- الـ Worker بيخبّي المفتاح، لكن رابطه عام: أي حد يقدر يستهلك من حصتك. الـ `ALLOWED_ORIGINS` والـ `RATE_LIMIT` بيصعّبوا ده بس مش بيمنعوه تماماً.
- الـ rate limit في ذاكرة الـ Worker (لكل instance). لو احتجت أقوى استخدم Cloudflare Rate Limiting.
- عشان تلغي الوصول بسرعة: امسح الـ Secret أو اعمل مفتاح جديد.
