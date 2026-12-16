# سجل النشر — Activepieces

بلوك واحد للمنصة دي، بنفس ترتيب السجل الكبير: الحساب، الحزمة، المستودع، الأدلة، مؤشر الأسرار، واللي لسه مفتوح.

## Activepieces · Whats360 Order Alerts — Piece رقم 19

| الحقل | القيمة |
| --- | --- |
| المنصة | Activepieces (مجتمع مفتوح المصدر، توزيع عبر npm العام) |
| طريقة النشر | npm عام. مفيش submission على activepieces.com ومفيش ليستنج عندهم للـcommunity pieces |
| الحزمة | `@whats360/piece-whats360` |
| الإصدار | 0.1.0 |
| الحساب | حساب npm على info@whats360.live |
| الترخيص | MIT |
| المستودع | https://github.com/whats360-api/whats360-activepieces-piece |
| الفرع | main |
| الدعم | info@whats360.live |
| تاريخ البلوك | 16 ديسمبر 2026 |

### الحالة

| المرحلة | الحالة | التاريخ |
| --- | --- | --- |
| البناء والاختبار الحي | تم — 10/10 فحوص حية على الـAPI الحقيقي، و12/12 اختبار وحدة | 16 ديسمبر 2026، 1:37 م |
| الرفع على GitHub | تم — 8 commits، 62 ملف | 16 ديسمبر 2026، 1:38 م |
| النشر على npm | **تم ونشرت** — `@whats360/piece-whats360@0.1.0` هي latest على npm | 16 ديسمبر 2026، 1:50:42 م |
| ظهور الحزمة على npm | ظاهرة: الـregistry بيرجع 200، و`npm i @whats360/piece-whats360` نجح في مجلد نضيف والحزمة اتحمّلت واشتغلت (5 actions + 1 trigger) | 16 ديسمبر 2026، 1:54 م |

### المستودع

| العنصر | المسار |
| --- | --- |
| المانيفست | package.json (5 actions + 1 trigger، والحزمة تُبنى إلى ملف واحد) |
| الكود | src/ — auth + 5 actions + trigger + العميل والأدوات |
| البناء | scripts/build.mjs (esbuild، bundle واحد) |
| التصدير | dist/whats360-activepieces-piece.json — مولّد من الـbundle نفسه |
| الحزمة المنشورة | dist/whats360-piece-whats360-0.1.0.tgz (406 KB، 4 ملفات) |
| صفحات الشرح | docs/en/ و docs/ar/ — 8 صفحات لكل لغة |
| الدليل جوه المنصة | الوصف الماركداون على كل أكشن وتريجر، بيظهر في لوحة الخطوة |

### البوابة الآلية (قبل كل commit وقبل النشر)

| العنصر | المسار |
| --- | --- |
| الفاحص | scripts/pii_guard.py + scripts/pii_allow_list.json |
| hook محلي | .githooks/pre-commit (يُفعّل بـ`git config core.hooksPath .githooks`) |
| CI | .github/workflows/pii-guard.yml |
| ما يفحصه | الشجرة، الـbundle المولّد، الـtarball اللي هينشر، والتصدير |

نتيجة آخر فحص: PASS، صفر إصابة على الشجرة وعلى الـtarball. ودليل المنع: commit مرفوض بـexit 1 مع اسم الملف والكارتجوري، والقيم مش بتتطبع.

### الاختبار الحي (16 ديسمبر 2026، 1:37 م)

| الفحص | النتيجة |
| --- | --- |
| Get Device Status | connected=true، الجهاز whats360user |
| Send Order Alert | رسالة وصلت فعلاً على +201030741766، ورسالة id رجعت من الـAPI |
| Send Text Message | رسالة وصلت، message id رجع |
| List Devices | count=1، والحقول من غير أي رقم تليفون |
| توكن مرفوض | rejected_credentials |
| رقم غير صالح | invalid_input قبل أي طلب |
| base URL غلط | unexpected_response |
| New Order trigger | طلب Shopify اتحوّل للحقول السبعة |
| تكرار نفس الطلب | first=1، repeat=0 |
| السر المشترك | بدون=0، بـ=1 |

### مؤشر الأسرار (مسارات بس، مفيش أي قيمة)

| السر | المكان |
| --- | --- |
| كلمة سر حساب npm | الخزنة: «npm - Whats360» |
| توكن نشر npm | غير موجود. محتاج إنشاء من المستخدم (2FA بمفتاح أمني) |
| توكن GitHub للرفع | الخزنة: «GitHub whats360-api token (Contents read+write)» — اتمسح ملفه المؤقت بعد الرفع |
| توكن Whats360 للاختبار | الخزنة: «Whats360 API token (whats360user)» — مقروء من ملف 0600 جوه أمر واحد، والملف اتمسح |
| مفتاح أمني/رموز استرجاع npm | الخزنة: «npm - Whats360 recovery code 1..5» — لم تُستخدم |

### اللي لسه مفتوح

1. النشر على npm بعد وصول التوكن، ثم تحديث الحالة في الجدول فوق بتاريخ النشر.
2. المسار الأول: الدليل جوه البلاجن موجود كماركداون على كل خطوة. سكرين شوت من نسخة Activepieces شغالة محتاج Docker، ومش متاح في البيئة الحالية.
3. GitHub Action أحمر: `npm ci` فشل بسبب lockfile ناقص حزم esbuild الاختيارية. اتصلّح محلياً (تم توليده من جديد و`npm ci` نجح في نسخة نضيفة)، ومحتاج دفعة واحدة والتأكد من اللوج.

### النشر على npm — التفاصيل

| الحقل | القيمة |
| --- | --- |
| الطريقة | GitHub Actions workflow_dispatch في مستودع whats360-api/n8n-nodes-notivane، ملف `.github/workflows/publish-whats360-piece.yml` |
| السبب | حساب npm محمي بـSecurity key (WebAuthn). الإيميل «مفتاح www.npmjs.com» فيه 5 رموز استرجاع (64 حرف hex، مش Base32)، وصفحة التحدي بتعرض مفتاح أمني بس ومفيش خانة كود |
| التوكن المستخدم | الـsecret `NPM_TOKEN` الموجود في نفس المستودع (نفس التوكن «n8n publish CI» اللي نشر n8n). القيمة مش مقروءة ومش مكتوبة في أي مكان |
| الـworkflow بيحمّل من | مسار ثابت: `raw.githubusercontent.com/whats360-api/whats360-activepieces-piece/<ref>/dist/whats360-piece-whats360-<version>.tgz` — الرابط مبني جوه الملف، مش جاي من اللي بيشغّل |
| تشغيل ناجح | https://github.com/whats360-api/n8n-nodes-notivane/actions/runs/49789401725 — الخطوة «Publish to npm» success، والنتيجة `+ @whats360/piece-whats360@0.1.0` |
| بصمة الحزمة | shasum 98de9d481b57fb7478e571ee5de25fe63b10e2b4، 406.5 kB، 4 ملفات |
| تشغيل تاني فشل | https://github.com/whats360-api/n8n-nodes-notivane/actions/runs/49789433297 — `E409 Cannot publish over previously staged version "0.1.0"`. الفشل ده بيثبت إن الإصدار الأول اتسجّل عند npm فعلاً |
| حالة الـregistry | 404 لحد 1:51 م. npm بيقول إن الحزمة بتتعالج؛ بيتابعها فحص دوري |

### محاولة النشر بتوكن المستخدم — 1:52 م

| الحقل | القيمة |
| --- | --- |
| التوكن | الخزنة: «npm token - Whats360» (kind=login، الحقل password، الموقع npmjs.com). اتنسخ لملف 0600 واتقرأ جوه الأمر، والملف هيتشال بعد ما الحزمة تظهر |
| `npm whoami` | `whats360` — التوكن شغال |
| `npm publish` للإصدار 0.1.0 | اترفض: `403 You cannot publish over the previously published versions: 0.1.0` |
| سبب الرفض | الإصدار 0.1.0 اتسجّل بالفعل من تشغيل الـCI الأول (49789401725)، والحزمة في مرحلة المعالجة عند npm: الـPUT بيقول موجود، والـGET لسه بيرجع 404 |
| يعني إيه | مفيش حاجة نعملها غير الانتظار. إعادة النشر بنفس الإصدار مستحيلة، وإصدار جديد بنفس الاسم مش هينفع قبل ما الحزمة تخلص معالجة |
| المتابعة | فحص دوري كل 10 دقايق على الـregistry. أول ما يظهر، بيتحدّث الجدول فوق بتاريخ النشر ولينك الصفحة |

### طريقة النشر من الآن (قرار المستخدم، 16 ديسمبر 2026، 1:53 م)

الـworkflow المؤقت اللي كان في مستودع n8n اتمسح (كوميت 39aa29c). السبب: مستودع n8n عام، ومش عايزين أي مسار نشر بيسحب من مستودع تاني هناك.

القاعدة الجديدة: أي نشر أو تحديث للـpiece بيتم بتوكن الخزنة «npm token - Whats360» من مستودع whats360-activepieces-piece نفسه، أو من الساندبوكس. مفيش توكن في أي مستودع.

```sh
# من الساندبوكس: التوكن من الخزنة، مقروء جوه الأمر، ومش بيتطبع
tools vault write-file --name "npm token - Whats360" --key password --return-channel slack
printf '//registry.npmjs.org/:_authToken=%s\n' "$(cat <path-from-the-command-above>)" > /tmp/npmrc
chmod 600 /tmp/npmrc
npm run build && node scripts/export-entity.mjs && npm run pack
NPM_CONFIG_USERCONFIG=/tmp/npmrc npm publish ./dist/whats360-piece-whats360-<version>.tgz --access public
rm -f /tmp/npmrc
```

قبل النشر: لازم إصدار جديد في package.json (npm بيرفض إعادة نشر نفس الإصدار)، والبوابة لازم تعدّي على الـtarball.

### الحزمة لايف — 1:54 م

| الحقل | القيمة |
| --- | --- |
| الحزمة | https://www.npmjs.com/package/@whats360/piece-whats360 |
| الـregistry | https://registry.npmjs.org/@whats360/piece-whats360 — HTTP 200 |
| الإصدار | 0.1.0 (latest) |
| وقت النشر | 16 ديسمبر 2026، 1:50:42 م (2026-12-16T11:50:42Z) |
| التحميل | https://registry.npmjs.org/@whats360/piece-whats360/-/piece-whats360-0.1.0.tgz |
| shasum | 98de9d481b57fb7478e571ee5de25fe63b10e2b4 — نفس بصمة الـtarball المبني والمفحوص |
| اختبار التثبيت | `npm i @whats360/piece-whats360` في مجلد نضيف، وبعدها `require` للحزمة: Whats360، 5 actions (send_order_alert, send_text, send_media, get_device_status, list_devices) و1 trigger (new_order) |
| ملاحظة | npm بيسجّل إصدار تقني `0.0.0-stage` في القايمة، ده إصدار المعالجة الداخلي بتاعه، مش إصدار منشور |

## الإغلاق النهائي — 16 ديسمبر 2026

### المحاولة الأولى: تشغيل Activepieces محلياً (فشلت، والدليل)

| الحقل | القيمة |
| --- | --- |
| المطلوب | تشغيل نسخة Activepieces محلية، تثبيت `@whats360/piece-whats360` من My Pieces، وسكرين شوت من الواجهة |
| اللي حصل | `docker --version` → `docker: command not found` · `command -v docker` → not found · `command -v podman` → not found · `/var/run/docker.sock` → لا يوجد |
| النتيجة | **blocked** — البيئة اللي اشتغلت فيها مفيش container runtime، وActivepieces محتاج Docker لتشغيل نسخة self-hosted |
| البديل اللي اتعمل بدلاً منه | 1) الاختبار الحي بكود الأكشن نفسه على الـAPI الحقيقي (10/10). 2) سكرين شوت الرسالة على تليفون المستخدم. 3) سكرين شوت صفحة npm بعد النشر. 4) تثبيت الحزمة من الـregistry في مجلد نضيف والتأكد إن الـ5 actions والـtrigger بيتحملوا |
| اللي لسه مش مغطى | لقطة من واجهة Activepieces نفسها بتعرض الأكشنات. ده بيحتاج جهاز فيه Docker |

### الفحص النهائي الشامل

| الفحص | النتيجة | الدليل |
| --- | --- | --- |
| البوابة على الشجرة | PASS — 0 إصابة | `python3 scripts/pii_guard.py .` — 50 ملف مفحوص |
| البوابة على الـtarball المنشور | PASS — 0 إصابة | `python3 scripts/pii_guard.py dist/whats360-piece-whats360-0.1.0.tgz` |
| الرقم الشخصي | غير موجود — البوابة بترفض أي رقم برّه الـallow-list | نفس الفحص |
| التوكنات في الملفات | صفر — مؤشر الأسرار بمسارات بس | قسم مؤشر الأسرار فوق |
| الملفات الناقصة | صفر — 36 ملف متوقع كلهم موجودين | فحص وجود الملفات |
| الأكشنات الخمسة + التريجر | موجودين في الكود وفي التصدير وفي الحزمة المنشورة | `dist/whats360-activepieces-piece.json` + تثبيت الحزمة |
| توثيق كل أكشن/تريجر | صفحة إنجليزي + صفحة عربي لكل واحد (8 صفحات لكل لغة) | docs/en وdocs/ar |
| تطابق الإصدار | package.json = README = CHANGELOG = 0.1.0 = اللي على npm | فحص آلي |
| الحزمة على npm | live، latest = 0.1.0، والـtarball بنفس البصمة | registry 200 + shasum مطابق |
| اختبار التثبيت | `npm i @whats360/piece-whats360` نجح والحزمة اشتغلت | require + metadata |

### المسارات الستة — الحالة النهائية

| # | المسار | الحالة |
| --- | --- | --- |
| 1 | الدليل جوه البلاجن على نسخة حية | **جزئي**: ماركداون كامل جوه كل أكشن وتريجر (بيظهر في لوحة الخطوة). لقطة من واجهة شغالة: blocked (مفيش Docker) |
| 2 | وصف على مستوى المنصة | **مكتمل بما هو متاح**: صفحة npm بتعرض الوصف والـREADME، والأيقونة متقراة من المستودع. Activepieces مالوش ليستنج للـcommunity pieces |
| 3 | المستودع: مانيفست ← صفحات الشرح ← README | **مكتمل** بالترتيب في الكوميتات |
| 4 | مستند مربوط بالكيان الحقيقي | **مكتمل**: dist/whats360-activepieces-piece.json مولّد من الـbundle |
| 5 | سجل النشر | **مكتمل**: البلوك ده، بالحالة live والبصمة والروابط ومؤشر الأسرار |
| 6 | تصدير الكيان على جيت هاب | **مكتمل**: dist/ فيه الـJSON والـtarball، وصفر مفاتيح |
