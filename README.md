# NUBRA نُبرا

الواجهة الأمامية لمنصة نُبرا: موقع ثابت ثنائي اللغة (عربي RTL / English LTR) بلا أي مكتبات أو خطوة بناء.

> نسخة عرض ببيانات تجريبية. لا يوجد خادم أو قاعدة بيانات، ولا يُحفظ أي حجز أو تسجيل أو دفع.

## التشغيل محليًا

```bash
python3 -m http.server 8000
```

ثم افتح http://localhost:8000

## الملفات

| الملف | المحتوى |
|---|---|
| `index.html` | هيكل الصفحة |
| `css/styles.css` | التصميم والألوان |
| `js/app.js` | العرض والتنقل والبحث والتصفية |
| `js/data/categories.js` | كتالوج الدورات (٤٦٨ دورة في ١٣ فئة) |
| `js/data/experts.js` | المحاضرون التجريبيون |
| `js/data/learning.js` | المحاضرات والدورات |
| `js/data/studio.js` | أقسام استوديو الخبير |
| `js/data/i18n.js` | نصوص الواجهة بالعربية والإنجليزية |
| `js/data/icons.js` | الأيقونات |
| `assets/logo-white.png` | الشعار |

## النشر على GitHub Pages

من إعدادات المستودع: **Settings → Pages → Deploy from a branch**، ثم اختر `main` والمجلد `/ (root)`.
