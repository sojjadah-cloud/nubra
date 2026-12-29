# NUBRA نُبرا

منصة عُمانية أولًا تصل الأكاديميين والخبراء بالأفراد والمؤسسات، بالعربية والإنجليزية.

> نسخة عرض ببيانات تجريبية. لا يوجد خادم بيانات أو تسجيل دخول أو دفع. ما يكتبه الزائر يُحفظ في متصفحه فقط.

## التشغيل

يتطلب Node.js 22 أو أحدث.

```bash
npm ci
npm run dev
```

للإنتاج:

```bash
npm run build
npm start
```

## الاختبارات

```bash
npm test
npx playwright install chromium
npm run build && npm run test:e2e
```

## الوثائق

- [تدقيق الموقع السابق](docs/AUDIT.md)
- [البنية والقرارات](docs/ARCHITECTURE.md)
- [ما يحتاجه الإطلاق](docs/BACKEND.md)
