# رحلة في أعماق الأرض

موقع تعليمي تفاعلي عن البراكين والزلازل — عمل الطالبة رزان إلياس، الصف الثاني المتوسط.

## التشغيل
```bash
npm install
npm run dev          # تشغيل محلي
npm run build        # بناء موقع عادي في مجلد dist
npm run build:single # بناء ملف HTML واحد مستقل في dist (يمكن فتحه بلا خادم)
```

## التقنيات
React 18 + Vite، Three.js عبر React Three Fiber و Drei، Framer Motion، Lenis للتمرير الناعم، Lucide للأيقونات، CSS Modules.

## تنظيم الملفات
- `src/data/content.js` — كل المحتوى العلمي، أسئلة الاختبار، والمراجع (عدّلي النصوص من هنا).
- `src/three/` — المجسمات ثلاثية الأبعاد (البركان، مقطع الأرض، الكرة والصفائح، محاكاة الحدود).
- `src/sections/` — أقسام الموقع، ولكل قسم ملف تنسيق `.module.css`.
- `src/components/` — شريط التنقل ومكونات مشتركة.
- `src/data/plateSteps.json` — حدود الصفائح من نموذج Bird (2003) PB2002.
