# PROPOSED — NOT IMPLEMENTED

These 37 REST operations are a possible replacement for the [browser services](API.md). They are absent from the export. There is no backend host. Do not send requests to the demo.

## Contract conventions

All paths below would use the prefix `/api/v1`. Braces denote opaque path parameters. Examples show the required fields and types for one valid operation. GET and DELETE use no body. A dash means only the path and authorization are needed. Other bodies are JSON. Amounts use integer INR minor units. Timestamps carry an explicit offset. Collection requests could accept a cursor and bounded limit.

An identity service would validate a short-lived proof, issue a protected session cookie and enforce revocation. Require authenticated role and resource checks on the server. Owner means the signed-in principal owns the target. Reject unauthenticated access with 401 and disallowed operations with 403. Validate request origin and CSRF protection for cookie-based writes. Require an Idempotency-Key on financial and reservation commands. Return 409 on version or state conflicts. Persist the result of each idempotent command.

### Payment and appointment consistency

Calculate totals on the server. Reserve inventory in the order transaction and release expired holds. A retry would create a new attempt on one order. Provider-hosted entry would keep credentials outside the application. Verify signed webhook bytes, time window and provider account, deduplicate event IDs and reconcile amount and currency before changing state. A browser redirect alone cannot settle an order. Serialize overlapping appointment writes and update the consultation in the same transaction. Consent events need immutable version references and independent review before any real use.

## Identity

| Method and path            | Purpose                    | Required access                   | Request example      | Success example                          | Error example                     |
| -------------------------- | -------------------------- | --------------------------------- | -------------------- | ---------------------------------------- | --------------------------------- |
| `POST /sessions`           | Exchange an identity proof | Visitor with valid identity proof | `{"proof":"opaque"}` | 201 `{"user":"u1","roles":["customer"]}` | 401 `{"error":"invalid_proof"}`   |
| `GET /sessions/current`    | Inspect current identity   | Signed in                         | —                    | 200 `{"user":"u1","roles":["customer"]}` | 401 `{"error":"expired_session"}` |
| `DELETE /sessions/current` | Revoke this session        | Signed in                         | —                    | 200 `{"revoked":true}`                   | 401 `{"error":"expired_session"}` |

## Catalogue

| Method and path                           | Purpose                  | Required access   | Request example                             | Success example                                                        | Error example                       |
| ----------------------------------------- | ------------------------ | ----------------- | ------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------- |
| `GET /products`                           | Browse visible products  | Public            | `?category=Face`                            | 200 `{"items":[{"id":"p1","name":"Serum"}]}`                           | 400 `{"error":"invalid_filter"}`    |
| `GET /products/{productId}`               | Read prices and variants | Public            | —                                           | 200 `{"id":"p1","variants":[{"id":"v1","ml":30,"priceMinor":129000}]}` | 404 `{"error":"product_missing"}`   |
| `POST /products`                          | Create a draft           | Catalogue manager | `{"name":"Serum","category":"Face"}`        | 201 `{"id":"p1","state":"draft"}`                                      | 422 `{"error":"invalid_name"}`      |
| `PATCH /products/{productId}`             | Publish or archive       | Catalogue manager | `{"state":"active"}`                        | 200 `{"id":"p1","state":"active"}`                                     | 409 `{"error":"variants_required"}` |
| `POST /products/{productId}/variants`     | Add packaging            | Catalogue manager | `{"ml":30,"priceMinor":129000}`             | 201 `{"id":"v1","currency":"INR"}`                                     | 409 `{"error":"duplicate_size"}`    |
| `PATCH /variants/{variantId}`             | Revise variant price     | Catalogue manager | `{"priceMinor":132000}`                     | 200 `{"id":"v1","priceMinor":132000}`                                  | 422 `{"error":"invalid_price"}`     |
| `GET /inventory/{variantId}`              | Inspect availability     | Stock manager     | —                                           | 200 `{"available":20,"reserved":1,"version":7}`                        | 404 `{"error":"unknown_variant"}`   |
| `POST /inventory/{variantId}/adjustments` | Record stock delta       | Stock manager     | `{"delta":-1,"reason":"count","version":7}` | 201 `{"available":19,"version":8}`                                     | 409 `{"error":"stale_version"}`     |

## Checkout

| Method and path                      | Purpose                           | Required access                             | Request example                                              | Success example                                                | Error example                        |
| ------------------------------------ | --------------------------------- | ------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------ |
| `GET /cart`                          | Read current cart                 | Owner                                       | —                                                            | 200 `{"lines":[{"variantId":"v1","quantity":1}]}`              | 401 `{"error":"expired_session"}`    |
| `PUT /cart/lines/{variantId}`        | Set quantity                      | Owner                                       | `{"quantity":1}`                                             | 200 `{"totalMinor":129000}`                                    | 409 `{"error":"insufficient_stock"}` |
| `DELETE /cart/lines/{variantId}`     | Remove a line                     | Owner                                       | —                                                            | 200 `{"lines":[]}`                                             | 404 `{"error":"line_missing"}`       |
| `POST /orders`                       | Reprice cart and reserve stock    | Owner                                       | `{"cartVersion":2,"shipping":"standard","deliveryRef":"d1"}` | 201 `{"id":"o1","state":"pending","amountMinor":129000}`       | 409 `{"error":"price_changed"}`      |
| `GET /orders`                        | List authorized history           | Owner or orders staff                       | `?limit=10`                                                  | 200 `{"items":[{"id":"o1","state":"placed"}]}`                 | 400 `{"error":"invalid_limit"}`      |
| `GET /orders/{orderId}`              | Read delivery and linked payments | Owner or orders staff                       | —                                                            | 200 `{"id":"o1","delivery":"confirmed","payments":["t1"]}`     | 404 `{"error":"order_missing"}`      |
| `PATCH /orders/{orderId}/delivery`   | Advance fulfilment or cancel      | Orders staff or eligible owner cancellation | `{"state":"processing","version":3}`                         | 200 `{"state":"processing","version":4}`                       | 409 `{"error":"invalid_transition"}` |
| `POST /orders/{orderId}/payments`    | Create provider attempt           | Owner                                       | `{"method":"upi"}`                                           | 201 `{"id":"t1","state":"pending","providerSession":"opaque"}` | 409 `{"error":"already_paid"}`       |
| `GET /payments/{paymentId}`          | Inspect result                    | Owner or finance                            | —                                                            | 200 `{"id":"t1","state":"paid"}`                               | 404 `{"error":"payment_missing"}`    |
| `POST /payments/{paymentId}/refunds` | Request refund                    | Finance                                     | `{"amountMinor":129000}`                                     | 202 `{"id":"rf1","state":"queued"}`                            | 409 `{"error":"not_refundable"}`     |
| `POST /webhooks/payments`            | Receive signed event              | Verified provider                           | `{"eventId":"e1","providerRef":"x1","state":"paid"}`         | 200 `{"received":true}`                                        | 401 `{"error":"bad_signature"}`      |

## Care

| Method and path                            | Purpose                     | Required access              | Request example                                                       | Success example                                          | Error example                       |
| ------------------------------------------ | --------------------------- | ---------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------- |
| `POST /consultations`                      | Request a time              | Owner                        | `{"service":"Hair","preferred":"2030-02-01T10:00:00+05:30"}`          | 201 `{"id":"r1","state":"requested"}`                    | 422 `{"error":"invalid_slot"}`      |
| `GET /consultations`                       | List permitted requests     | Owner or coordinator         | `?state=requested`                                                    | 200 `{"items":[{"id":"r1"}]}`                            | 400 `{"error":"invalid_state"}`     |
| `PATCH /consultations/{requestId}`         | Assign or cancel request    | Coordinator                  | `{"coordinatorId":"u2"}`                                              | 200 `{"id":"r1","coordinatorId":"u2"}`                   | 409 `{"error":"closed_request"}`    |
| `POST /appointments`                       | Reserve a slot              | Coordinator                  | `{"requestId":"r1","start":"2030-02-01T10:00:00+05:30","minutes":30}` | 201 `{"id":"a1","state":"confirmed"}`                    | 409 `{"error":"slot_taken"}`        |
| `GET /appointments`                        | Load calendar               | Owner or coordinator         | `?day=2030-02-01`                                                     | 200 `{"items":[{"id":"a1","requestId":"r1"}]}`           | 400 `{"error":"invalid_day"}`       |
| `PATCH /appointments/{appointmentId}`      | Reschedule or update status | Coordinator                  | `{"state":"cancelled"}`                                               | 200 `{"id":"a1","state":"cancelled"}`                    | 409 `{"error":"closed_slot"}`       |
| `POST /consultations/{requestId}/consents` | Append a decision           | Owner                        | `{"version":"1.0","decision":"accepted"}`                             | 201 `{"id":"c1","decision":"accepted"}`                  | 409 `{"error":"stale_form"}`        |
| `GET /consultations/{requestId}/consents`  | Read event history          | Owner or authorized reviewer | —                                                                     | 200 `{"events":[{"id":"c1","decision":"accepted"}]}`     | 403 `{"error":"forbidden"}`         |
| `POST /consents/{consentId}/withdrawals`   | Append a withdrawal         | Owner                        | `{"reasonCode":"user_choice"}`                                        | 201 `{"id":"c2","previous":"c1","decision":"withdrawn"}` | 409 `{"error":"already_withdrawn"}` |

## Operations

| Method and path                         | Purpose                        | Required access         | Request example                                                         | Success example                                          | Error example                          |
| --------------------------------------- | ------------------------------ | ----------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------- |
| `GET /customers/{customerId}`           | Show permitted profile summary | Owner or scoped support | —                                                                       | 200 `{"id":"u1","orderCount":1}`                         | 403 `{"error":"forbidden"}`            |
| `GET /notifications`                    | List inbox                     | Signed in               | `?unread=true`                                                          | 200 `{"items":[{"id":"n1","type":"order"}]}`             | 401 `{"error":"expired_session"}`      |
| `PATCH /notifications/{notificationId}` | Set read state                 | Owner                   | `{"read":true}`                                                         | 200 `{"id":"n1","read":true}`                            | 404 `{"error":"notification_missing"}` |
| `GET /analytics/overview`               | Aggregate permitted metrics    | Analyst                 | `?from=2030-01-01&to=2030-01-31`                                        | 200 `{"paidOrders":1,"revenueMinor":129000}`             | 400 `{"error":"invalid_range"}`        |
| `POST /reports`                         | Queue scoped export            | Reporting role          | `{"type":"sales","format":"csv","from":"2030-01-01","to":"2030-01-31"}` | 202 `{"id":"j1","state":"queued"}`                       | 422 `{"error":"unsupported_report"}`   |
| `GET /reports/{jobId}`                  | Retrieve export status         | Authorized job owner    | —                                                                       | 200 `{"id":"j1","state":"ready","downloadRef":"opaque"}` | 410 `{"error":"export_expired"}`       |
