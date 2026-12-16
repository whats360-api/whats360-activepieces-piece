# طلب جديد (تريجر)

## إيه ده

تريجر webhook: المتجر يبعت الطلب، والفللو يبدأ.

## إزاي توصّله

1. ضيف **New Order** كأول خطوة.
2. انسخ لينك الـwebhook اللي الخطوة بتعرضه.
3. في المتجر، ضيف اللينك ده كـwebhook للطلبات (Shopify: Settings > Notifications > Webhooks وحدث `orders/create`؛ WooCommerce: Settings > Advanced > Webhooks؛ سلة: صفحة الـwebhooks).
4. شغّل الخطوة مرة بطلب تجريبي واتأكد إن الحقول وصلت.

## الحقول

| الحقل | ملاحظات |
| --- | --- |
| Shared secret | اختياري. لما تحطه، الطلب لازم يجيب نفس القيمة في `?secret=...` أو في هيدر `x-whats360-secret`، وإلا بيتجاهله. سيبه فاضي لو عايز تعتمد على لينك الـwebhook لوحده؛ اللينك نفسه مش قابل للتخمين. |
| Ignore a repeated order | شغال افتراضياً. رقم طلب بدأ الفلو قبل كده بيتشال، فمتجر بيبعت نفس الـwebhook مرتين مش هيبعت رسالتين. اقفله لو المتجر بيبعت تحديثات الحالة كأحداث جديدة لنفس الطلب. |

## بيرجع إيه

`order_id` و`customer_name` و`customer_phone` و`total` و`currency` و`store_name` و`items` و`received_at`، والـpayload الأصلي زي ما هو في `raw`.

نفس أسماء الحقول بتتقرأ من Shopify (`order_number` و`customer.first_name` و`line_items`) وWooCommerce (`id` و`billing.first_name`) وسلة (`data.*`)، فالفلو الواحد بيشتغل مع التلاتة.
