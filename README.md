# موقع اقتراحات فقرة الستاند أب – حفلة الكريسماس

موقع Next.js عربي RTL. الجمهور يرسل اقتراحات خاصة، والأدمن المضاف يدويًا في Supabase فقط يستطيع قراءتها وإدارة حالتها وحذفها.

## 1) إعداد Supabase
1. أنشئ مشروعًا جديدًا من https://supabase.com/.
2. افتح SQL Editor ثم شغّل محتوى الملف `supabase.sql` كاملًا.
3. من Project Settings > API انسخ Project URL والمفتاح Publishable (أو anon القديم).
4. من Authentication > Users أنشئ مستخدمًا للأدمن بإيميل وكلمة مرور.
5. انسخ UUID الخاص بالمستخدم من Authentication > Users.
6. في SQL Editor نفّذ الأمر التالي بعد استبدال UUID:

```sql
insert into public.admin_users (user_id)
values ('ضع-UUID-الأدمن-هنا');
```

لا تضف أي مستخدم عادي إلى جدول `admin_users`.

## 2) تشغيل المشروع محليًا
تحتاج Node.js 20 أو أحدث.

```bash
npm install
```

انسخ `.env.example` إلى `.env.local` ثم ضع بيانات مشروعك:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

ثم شغّل:

```bash
npm run dev
```

افتح http://localhost:3000.
- صفحة الجمهور: `/`
- لوحة الأدمن: `/admin`

## 3) رفعه على GitHub وVercel
1. ارفع ملفات هذا المشروع إلى Repository جديد على GitHub.
2. افتح https://vercel.com/ واختر Add New > Project ثم استورد Repository.
3. في Environment Variables أضف `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY` بالقيم نفسها من Supabase.
4. اضغط Deploy.
5. بعد النشر جرّب إرسال اقتراح، ثم افتح `/admin` وسجّل الدخول بحساب الأدمن.

## ملاحظات أمنية
- لا تضع `service_role` أو `secret key` في الموقع أو GitHub أو أي متغير يبدأ بـ `NEXT_PUBLIC_`.
- استخدم المفتاح Publishable/anon فقط في الواجهة؛ سياسات RLS في `supabase.sql` تمنع الزوار من قراءة المشاركات.
- أضف الأدمن يدويًا من SQL فقط. إنشاء حساب Auth وحده لا يمنحه صلاحية الأدمن.
- رابط `/admin` ليس سرًا؛ الحماية الحقيقية من Supabase Auth وRLS.
- يفضّل تفعيل CAPTCHA أو حماية إضافية من الإرسال الآلي قبل نشر الموقع لجمهور كبير.

## محتويات المشروع
- `app/page.tsx`: صفحة إرسال الاقتراحات.
- `app/admin/page.tsx`: تسجيل دخول ولوحة تحكم الأدمن.
- `app/globals.css`: التصميم.
- `public/scout-logo.png`: الصورة المرفقة المستخدمة كشعار.
- `supabase.sql`: الجداول وسياسات الوصول.
