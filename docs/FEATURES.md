# Feature guide

[All pages](ROUTES.md) · [Walkthrough](DEMO-GUIDE.md) · [Behavioral tests](TESTING.md)

## Healthcare and discovery

The homepage introduces the clinic concept through a scroll sequence, service directory, FAQ and sample consultation. Desktop navigation groups related destinations. The mobile drawer exposes submenus and touch controls. Service previews respond to selection and navigation. Breadcrumbs and related-topic lists support returning to the family page.

| Family        |                       Generated child pages | Interactive study on family page |
| ------------- | ------------------------------------------: | -------------------------------- |
| Slimming      | 7 including the weight management rationale | —                                |
| Skin          |                                          14 | Skin cross-section               |
| Hair          |                                           5 | Follicles                        |
| Laser         |                                           0 | Handpiece                        |
| Ayurveda      |                                           5 | —                                |
| Physiotherapy |                                           0 | Knee joint                       |

The 31 children comprise 30 topics and one rationale. About links to a service and city review preview. Nothing is published. Contact and legal screens identify information that remains unavailable. The standalone healthcare payment preview toggles an illustrative message. It creates no shop order.

**Sample consultations** use predefined identities, a sample contact selector, a service, optional message selection, treatment and preferred time. The shortcut fills valid sample values. The service link can preselect a category. The request stores the profile index and scheduling choices, excluding the phone and optional message. An empty time defaults to tomorrow at 10 am. The optional consent selector records Accepted or Rejected, or skips the event. The form does not solicit medical details or signatures.

## 3D and motion

[Stage](../components/Stage.tsx) and [ClinicalModel](../components/ClinicalModel.jsx) present four simplified studies. Drag or use rotation buttons, zoom, reset rotation and select landmark markers. The knee can bend. The illustrations explain interface behavior and carry no diagnostic meaning.

[Viewer](../components/shop/Viewer.tsx) and [Bottle](../components/shop/Bottle.jsx) render fictional packaging using Three.js and React Three Fiber. Drag horizontally with a pointer or touch, focus the viewer for left and right arrow control, press Home to reset, or use the gallery and zoom controls. The hero and bottle story use GSAP ScrollTrigger. Clinical navigation pairs artwork by service family. CSS and browser animation APIs handle smaller transitions. Motion's react-mini hook animates checkout summary changes for 0.2 seconds unless reduced motion is requested.

Both scene types use demand rendering and device-sensitive pixel ratio caps. Reduced motion, unavailable WebGL 2, a reported data-saving preference or device memory of 2 GB or less can select stills. [Measurements and tradeoffs](PERFORMANCE.md) explain the loading behavior.

## Shop and checkout

The collection supports category filters, quick add, sample ratings and product details. Variants have separate prices and quantities. The cart drawer supports increment, decrement, removal and persistence. The following values are the defaults before local edits.

| Product       | Category | First size     | Second size     |
| ------------- | -------- | -------------- | --------------- |
| Dewdrop Serum | Face     | 30 ml · ₹1,290 | 50 ml · ₹1,790  |
| Silk Oil      | Hair     | 30 ml · ₹990   | 50 ml · ₹1,490  |
| Dusk Milk     | Body     | 50 ml · ₹1,190 | 100 ml · ₹1,890 |

Checkout moves through cart, delivery, shipping, payment, processing and result. Choose one of two fictional profiles. Standard shipping is free with a five-day estimate. Express adds ₹149 for two days. GLOW10 rounds a 10% merchandise discount to the nearest rupee. CARE100 deducts up to ₹100. Shipping is added afterward. Quantity, availability, visibility, size and pricing matter at submission.

| Method           | Fixed choices in the simulation                                                              |
| ---------------- | -------------------------------------------------------------------------------------------- |
| UPI              | Google Pay, PhonePe, Paytm, BHIM, Amazon Pay UPI, other apps, sample ID and non-scannable QR |
| Cards            | Masked Visa and American Express credit, Mastercard and RuPay debit                          |
| Net banking      | SBI, HDFC Bank, ICICI Bank, Axis Bank, Kotak Mahindra Bank and Other bank · Sample Bank      |
| Wallets          | Paytm Wallet, Amazon Pay Balance and Sample Wallet                                           |
| Cash on delivery | Due on delivery                                                                              |
| EMI              | 3, 6 or 12 months with an illustrative monthly amount                                        |
| Pay Later        | In 14 or 30 days                                                                             |

These names are UI labels. There are no provider integrations or credential inputs. Success clears ordered lines. Pending puts the order on hold. Failed and Cancelled retain the basket. Retrying a pending attempt cancels its hold. The submit lock handles rapid repeated clicks in that view.

## Customer orders

The result shows a reference and links to tracking. Browser history includes attempts. Successful, uncancelled orders expose a watermarked plain-text invoice. The customer can advance demo delivery one step at a time and confirm a cancellation before delivery. An empty tracking preview can use an ephemeral example. See [lifecycle and calculations](DATA-MODELS.md).

## Administration

Choose Administrator for the entire workspace, Order Manager for orders, payments, products and inventory, or Consultation Coordinator for consultations, calendar and consent. The menu changes by role. A user can change browser state directly, so the chooser provides no authorization boundary.

| Area                  | Behavior                                                                                                                                                                                                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell                 | Collapsible desktop menu, phone navigation dialog, company breadcrumb, workspace search, theme switch, notification count, profile and logout.                                                                                                                                                        |
| Overview              | Filter by source and today, 7 days, 30 days or custom dates. Switch the SVG trend between revenue and order volume, explore dates with the slider and select distribution labels for shares. Inspect payment methods, fulfilment stages, paid product lines, care demand and recent browser activity. |
| Orders and payments   | Search, filter, sort and page through rows. Open references for items, attempts, printable details, invoices, approval and eligible simulated refunds.                                                                                                                                                |
| Care                  | Confirm requests with one of three sample coordinators. Reschedule or cancel, mark complete and inspect day, week, month and upcoming lists. Confirmations check other confirmed browser visits for starts within 30 minutes for the same coordinator. Completion can be simulated early.             |
| Consent and customers | View versioned events and append withdrawals. Inspect fictional profiles, paid totals, recent activity dates, orders and scheduled visits.                                                                                                                                                            |
| Catalogue             | Add or edit a product, description, category, two bottle sizes, prices and availability. Archive to hide. The three supplied products keep their 3D experiences. Added products use sample artwork.                                                                                                   |
| Activity              | Browser events drive unread counts. Mark individual entries or all read. Search the activity list and filter read state. This history can be changed or erased.                                                                                                                                       |
| Reports               | Sales, orders, payments, product performance, consultations and inventory. Export filtered CSV or print. Current inventory is independent of historic sales dates.                                                                                                                                    |
| Settings              | Dashboard display name, demo administrator alias, light or dark mode, alerts, ISO date option, INR code or symbol, sample hours and confirmed local reset. Hours are illustrative. Public branding stays unchanged.                                                                                   |

The chart implementation uses SVG, CSS gradients and React. No separate chart library is installed. Source filters affect applicable record lists. Current catalogue and browser activity can still appear alongside example data.
