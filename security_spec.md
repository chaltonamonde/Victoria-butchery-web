# Victoria Butcheries Firebase backend

Firebase project: `victoria-butcheries-ltd`. The app uses Firebase Authentication and Firestore only; it does not require Cloud Functions or a paid Firebase plan.

## Firestore data structure

- `admins/{uid}`: manually managed approval record: `{ email, name, role: "admin" }`. The ID must be the Firebase Authentication UID. App clients cannot create, update, delete, or list admin records.
- `orders/{autoId}`: order ID, `orderNumber`, `sequence`, `orderYear`, source/client type, customer and delivery details, `items` (`meat`, `cut`, positive `kg`, `prepNotes`), `notes`, status, optional `internalNotes`, updater metadata, and Firestore `createdAt`/`updatedAt` timestamps. The only public write is a valid new order with status `New`; reads and updates are admin-only.
- `counters/orders-{year}`: `{ orderYear, lastSequence, lastOrderId, lastOrderNumber, updatedAt }`. Order creation is a Firestore transaction that increments this shared counter. This serializes concurrent submissions and prevents duplicate yearly numbers. The public can read only the current-year counter value because checkout must read it in its transaction; it contains no customer information.
- `customers/{normalizedPhone}`: phone-keyed customer roll-up with name, phone, client type, order count, most recent order timestamp, and order ID. Reads are admin-only. To work without Cloud Functions, the one exception is a narrowly validated create/update written atomically with a valid order and matching counter; no standalone customer write or public read is allowed. Admins may edit customer profile fields.
- `products/{categoryId}`: category/assortment name, category, description, cuts, image URL, visibility, sort order, and update timestamp. There are no prices or stock quantities. Public users can read visible products; approved admins can manage products.
- `chats/{anonymousUid}`: one customer-owned chat with contact details, open/resolved state, latest message metadata, unread counters, timestamps, and latest message ID. `chats/{anonymousUid}/messages/{messageId}` stores immutable messages. Anonymous customers can read/write only their own chat; approved admins can read and manage conversations.

Order numbers use `VBL-{UTC year}-{sequence}` (for example `VBL-2026-7`). The sequence is not padded. A public order, matching customer roll-up, and yearly counter update are required to commit together.

## Publish Firestore rules

The complete, paste-ready policy is in [`firestore.rules`](./firestore.rules). Rules are not published automatically by the app.

1. Open [Firebase Console](https://console.firebase.google.com/) and select `victoria-butcheries-ltd`.
2. Go to **Build → Firestore Database → Rules**.
3. Replace the editor contents with the full contents of this project's `firestore.rules`.
4. Click **Publish** and verify the project name before confirming.
5. Test customer order creation and admin access after publishing. Do not leave permissive test-mode rules in production.

## Create the first admin

1. In Firebase Console, go to **Build → Authentication → Sign-in method** and enable **Email/Password**.
2. In **Authentication → Users**, create or locate `warrynpaul88@gmail.com`. Verify the email address, then copy its **UID**.
3. Go to **Build → Firestore Database → Data** and create a collection named `admins`.
4. Create a document whose document ID is exactly that UID. Add:
   - `email` (string): `warrynpaul88@gmail.com`
   - `name` (string): the administrator's display name
   - `role` (string): `admin`
5. Sign in at `/admin`. The app checks both the verified Auth email and the matching UID document. If no valid document exists, it shows the not-approved message.

Never add an admin-creation button or client-side bypass. Admin documents must be provisioned by a trusted operator in the Firebase Console.

## App Check and basic spam controls

The app initializes Firebase App Check with reCAPTCHA v3 when `VITE_RECAPTCHA_SITE_KEY` (or `recaptchaSiteKey` in the local Firebase config) is set.

1. In Firebase Console, open **App Check**, register the web app with **reCAPTCHA v3**, and add the real storefront host to the allowed domains in the reCAPTCHA configuration.
2. Set `VITE_RECAPTCHA_SITE_KEY` in local/deployment environment variables. The site key is public; do not put a reCAPTCHA secret key in frontend code.
3. Deploy the app, then check App Check request metrics for Firestore and allow legitimate traffic to establish.
4. Only after valid requests are showing, enable Firestore enforcement in App Check. Enforcing before the app is configured can block legitimate customers.

The order forms also have honeypot fields; Firestore rules bound fields, item counts, quantities, status, timestamps, and the customer/counter transaction. Chat messages have a three-second server-side cooldown. These reduce common spam but are not a per-IP rate limiter. Without a trusted server/Cloud Function, a determined client can bypass browser-only honeypots; monitor App Check metrics and use Firebase's built-in abuse protections.

## Indexes

No composite indexes are required by the current queries:

- Public products filter on `visible`; results are sorted in the browser.
- Orders are sorted in the browser after the admin listener.
- Customers order by `updatedAt`.
- Chats order by `lastMessageAt`.
- Messages order by `createdAt`.

Firestore's default single-field indexes cover these queries. If a future query combines multiple filter/order fields, Firestore will provide a link to create the needed composite index; review the requested fields before creating it.

## Migration and sample data

The app no longer loads seeded/sample products or demo orders; empty Firestore collections render empty states. This code change does not erase existing Firestore documents. Before switching an existing database to the new schema, export/inspect it, then migrate valid records or delete only records positively identified as demos in the Firebase Console. The new rules intentionally prevent app-side order deletion.

## Smoke-test checklist

1. With App Check configured and rules published, place a customer order. Confirm a slip appears only after save succeeds and the form stays filled if Firestore rejects the write.
2. Sign in as an approved admin at `/admin`; confirm the new order appears without refreshing and appears in live search/summary views.
3. Change its status and add an internal note; verify both persist after a reload.
4. Sign out and attempt to read/list `orders` and `customers`; both must be denied. Public products should return only `visible: true` documents.
5. Try creating an order with status `Delivered`, missing required fields, a zero/negative kg quantity, oversized text, or an order without its matching counter/customer transaction; every attempt must be denied.
6. Sign in anonymously as customer A and try to read customer B's chat/messages; the request must be denied.
