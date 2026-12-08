# داش بورد CAIID01 — Staging & Sortation

داش بورد بيعرض أرقام الاستيدج والسورتيشن وإنتاجية كل شخص بالأسامي، وفيه زراير بتنزّل التقارير PDF.

## بيشتغل إزاي

1. تفتح Minutes Central، وتدوس **🔄 حدّث كله** من اللوحة السودا (سكريبت Tampermonkey).
2. السكريبت بيلف على السورتيشن والاستيدج، ويرفع كل الأرقام بالأسامي لشيت **DASH BOARD STAGE** عن طريق Apps Script.
3. الموقع بيقرا من الشيت ويعرض كل حاجة. دوس **🔄 حدّث** في الموقع.

## الملفات

| الملف | بيعمل إيه |
|---|---|
| `index.html` + `app.js` | الموقع |
| `config.js` | لينك الشيت (اختياري) |
| `apps-script/Code.gs` | بيكتب الأرقام في الشيت (بيتحط جوه الشيت) |
| `userscript/noon-minutes-dashboard.user.js` | سكريبت Tampermonkey |

## تابات الشيت
- **Summary**: أرقام Staging وPending Staging ووقت التحديث.
- **Sort_Jobs**: كل جوبة سورتيشن بالتاريخ والاسم (الأيام القديمة بتفضل، يعني فيه هيستوري).
- **Staging_Totes**: كل توت في الاستيدج وقت آخر Export بالاسم.

## التركيب (مرة واحدة)

### 1) Apps Script جوه الشيت
1. افتح شيت DASH BOARD STAGE ← **Extensions ← Apps Script**.
2. امسح الكود والزق محتوى `apps-script/Code.gs`، واحفظ.
3. **Deploy ← New deployment ← Web app**: Execute as **Me**، Who has access **Anyone within noon.com** (أو Anyone).
4. انسخ **Web app URL**.

### 2) السكريبت
1. ثبّته من: `https://raw.githubusercontent.com/iafify-star/DASHBORAD-STAGE/main/userscript/noon-minutes-dashboard.user.js`
2. في Minutes Central افتح **📊 الداش بورد ← ⚙️ ربط الموقع**، وحط Web app URL وID شيت الحضور واليوزر بتاعك.

### 3) الموقع
أول ما تفتحه، حط لينك شيت DASH BOARD STAGE (بيتحفظ على الجهاز).
