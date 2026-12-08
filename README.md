# داش بورد CAIID01 — Staging & Sortation

داش بورد بيعرض أرقام الاستيدج والسورتيشن وإنتاجية كل شخص، وفيه زراير بتنزّل التقارير PDF.

## الريبو فيه إيه

| الملف | بيعمل إيه |
|---|---|
| `index.html` + `app.js` | الموقع نفسه (GitHub Pages) |
| `config.js` | رابط الـ Apps Script (اختياري) |
| `apps-script/Code.gs` | مخزن الداتا في Google Drive بتاعك، محمي بمفتاح سري |
| `userscript/noon-minutes-dashboard.user.js` | سكريبت Tampermonkey: بيسحب الأرقام من Minutes Central ويرفعها |

## بيشتغل إزاي

1. السكريبت جوه Minutes Central بيسحب الأرقام لما تدوس **🔄 حدّث كله**.
2. السكريبت بيرفع الأرقام لـ Google Apps Script بتاعك.
3. الموقع بيقرا الأرقام من هناك، **بالمفتاح السري بس**.

> ⚠️ الريبو Public. متحطش في الريبو أي أسامي ولا أرقام ولا المفتاح السري ولا ID شيت الحضور.
> الأرقام نفسها مش متخزنة هنا، متخزنة في Google Drive بتاعك.

## التركيب (مرة واحدة)

### 1) Google Apps Script
1. ادخل على https://script.google.com واعمل **New project**.
2. امسح الكود والزق محتوى `apps-script/Code.gs`، واحفظ.
3. اختار الدالة `setup` من فوق ودوس **Run**، ووافق على الصلاحيات.
4. افتح **Execution log**، هتلاقي **المفتاح السري (KEY)**. احتفظ بيه ومتبعتوش لحد.
5. دوس **Deploy ← New deployment ← Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. انسخ **Web app URL**.

### 2) السكريبت في Tampermonkey
1. افتح الرابط ده وTampermonkey هيعرض التثبيت:
   `https://raw.githubusercontent.com/iafify-star/DASHBORAD-STAGE/main/userscript/noon-minutes-dashboard.user.js`
2. في Minutes Central افتح **الداش بورد**، وبعدين دوس **⚙️ ربط الموقع** وحط:
   - Web app URL
   - المفتاح السري
   - ID شيت الحضور (الجزء اللي بين `/d/` و`/edit` في لينك الشيت)
   - اليوزر بتاعك (علشان ميدخلش في الترتيب)
3. دوس **🔄 حدّث كله**. لما يخلص، الأرقام بتترفع للموقع لوحدها.

### 3) الموقع
افتح `https://iafify-star.github.io/DASHBORAD-STAGE/`، وحط الـ Web app URL والمفتاح السري مرة واحدة.

## زراير الـ PDF
- 🏆 أبطال السورتيشن: كل سورتر عمل قد إيه (محسوب من Picking Container).
- 📦 أبطال الاستيدج: عدد التوتس لكل واحد (من Export صفحة Staging).
- 📊 ملخص المدير: صفحة واحدة بالتوتس والكمية لـ Staging وPending Staging وSortation.
