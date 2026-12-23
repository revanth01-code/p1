# Frontend route inventory

**64 distinct page paths** across 44 healthcare pages, seven shop pages and 13 administration pages. Links target the supplied deployment. Verification used the local production export. External HTTP checks timed out.

## Reading the tables

Static means a literal App Router page. Registry, Product and Module are dynamic source patterns expanded to static HTML by generateStaticParams in `app/[...path]`, `app/shop/[slug]` and `app/admin/[module]`. The registry reads [routes.json](../components/routes.json), Product reads [products.ts](../components/shop/products.ts) and Module reads [routes.ts](../app/admin/routes.ts). See [storage keys](DATA-MODELS.md). Direct load and refresh refer to clean URL hosting. A page can open without the records required to show a particular detail. Administration may first display the role chooser.

## Healthcare and information (4)

| Path                                                 | Module     | Page purpose | Source   | Main action                                  | Data                        | Direct + refresh |
| ---------------------------------------------------- | ---------- | ------------ | -------- | -------------------------------------------- | --------------------------- | ---------------- |
| [/](https://p1-gamma-nine.vercel.app/)               | Healthcare | Home         | Static   | Discover services and submit sample requests | P00 · registry + operations | Yes              |
| [/about](https://p1-gamma-nine.vercel.app/about)     | Healthcare | About Us     | Registry | Read clinic overview and follow review link  | P02 · registry              | Yes              |
| [/reviews](https://p1-gamma-nine.vercel.app/reviews) | Healthcare | Review       | Registry | Preview a service review                     | P03 · registry              | Yes              |
| [/contact](https://p1-gamma-nine.vercel.app/contact) | Healthcare | Contact Us   | Registry | Check contact information status             | P41 · registry              | Yes              |

## Service and treatment (37)

| Path                                                                                                                               | Module        | Page purpose                                    | Source   | Main action                                  | Data           | Direct + refresh |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------- | -------- | -------------------------------------------- | -------------- | ---------------- |
| [/services/slimming](https://p1-gamma-nine.vercel.app/services/slimming)                                                           | Slimming      | Slimming                                        | Registry | Explore service and open consultation        | P04 · registry | Yes              |
| [/services/slimming/weight-loss-management](https://p1-gamma-nine.vercel.app/services/slimming/weight-loss-management)             | Slimming      | Weight Loss Management                          | Registry | Read topic and open preselected consultation | P05 · registry | Yes              |
| [/services/slimming/fat-loss](https://p1-gamma-nine.vercel.app/services/slimming/fat-loss)                                         | Slimming      | Fat Loss                                        | Registry | Read topic and open preselected consultation | P06 · registry | Yes              |
| [/services/slimming/figure-correction](https://p1-gamma-nine.vercel.app/services/slimming/figure-correction)                       | Slimming      | Figure Correction                               | Registry | Read topic and open preselected consultation | P07 · registry | Yes              |
| [/services/slimming/body-contouring](https://p1-gamma-nine.vercel.app/services/slimming/body-contouring)                           | Slimming      | Body Contouring                                 | Registry | Read topic and open preselected consultation | P08 · registry | Yes              |
| [/services/slimming/muscle-toning-and-firming](https://p1-gamma-nine.vercel.app/services/slimming/muscle-toning-and-firming)       | Slimming      | Muscle Toning and Firming                       | Registry | Read topic and open preselected consultation | P09 · registry | Yes              |
| [/services/slimming/healthy-diet-advice](https://p1-gamma-nine.vercel.app/services/slimming/healthy-diet-advice)                   | Slimming      | Healthy Diet Advice                             | Registry | Read topic and open preselected consultation | P10 · registry | Yes              |
| [/services/slimming/why-alovia](https://p1-gamma-nine.vercel.app/services/slimming/why-alovia)                                     | Slimming      | Why Choose Alovia for Weight Management         | Registry | Read topic and open preselected consultation | P11 · registry | Yes              |
| [/services/skin](https://p1-gamma-nine.vercel.app/services/skin)                                                                   | Skin          | Skin                                            | Registry | Explore service and open consultation        | P12 · registry | Yes              |
| [/services/skin/acne-pimple-treatment](https://p1-gamma-nine.vercel.app/services/skin/acne-pimple-treatment)                       | Skin          | Acne/Pimple Treatment                           | Registry | Read topic and open preselected consultation | P13 · registry | Yes              |
| [/services/skin/acne-scar-treatment](https://p1-gamma-nine.vercel.app/services/skin/acne-scar-treatment)                           | Skin          | Acne Scar Treatment                             | Registry | Read topic and open preselected consultation | P14 · registry | Yes              |
| [/services/skin/dark-circles-under-eye-treatment](https://p1-gamma-nine.vercel.app/services/skin/dark-circles-under-eye-treatment) | Skin          | Dark Circles (Under Eye) Treatment              | Registry | Read topic and open preselected consultation | P15 · registry | Yes              |
| [/services/skin/pigmentation-treatment](https://p1-gamma-nine.vercel.app/services/skin/pigmentation-treatment)                     | Skin          | Pigmentation Treatment                          | Registry | Read topic and open preselected consultation | P16 · registry | Yes              |
| [/services/skin/skin-lightening-treatment](https://p1-gamma-nine.vercel.app/services/skin/skin-lightening-treatment)               | Skin          | Skin Lightening Treatment                       | Registry | Read topic and open preselected consultation | P17 · registry | Yes              |
| [/services/skin/anti-ageing-treatment](https://p1-gamma-nine.vercel.app/services/skin/anti-ageing-treatment)                       | Skin          | Anti Ageing Treatment                           | Registry | Read topic and open preselected consultation | P18 · registry | Yes              |
| [/services/skin/led-light-treatment](https://p1-gamma-nine.vercel.app/services/skin/led-light-treatment)                           | Skin          | LED Light Treatment                             | Registry | Read topic and open preselected consultation | P19 · registry | Yes              |
| [/services/skin/stretch-mark-treatment](https://p1-gamma-nine.vercel.app/services/skin/stretch-mark-treatment)                     | Skin          | Stretch Mark Treatment                          | Registry | Read topic and open preselected consultation | P20 · registry | Yes              |
| [/services/skin/fine-lines-wrinkle-treatment](https://p1-gamma-nine.vercel.app/services/skin/fine-lines-wrinkle-treatment)         | Skin          | Fine Lines & Wrinkle Treatment                  | Registry | Read topic and open preselected consultation | P21 · registry | Yes              |
| [/services/skin/tattoo-removal](https://p1-gamma-nine.vercel.app/services/skin/tattoo-removal)                                     | Skin          | Tattoo Removal                                  | Registry | Read topic and open preselected consultation | P22 · registry | Yes              |
| [/services/skin/mole-and-wart-removal](https://p1-gamma-nine.vercel.app/services/skin/mole-and-wart-removal)                       | Skin          | Mole and Wart Removal                           | Registry | Read topic and open preselected consultation | P23 · registry | Yes              |
| [/services/skin/medi-facial](https://p1-gamma-nine.vercel.app/services/skin/medi-facial)                                           | Skin          | Medi-Facial                                     | Registry | Read topic and open preselected consultation | P24 · registry | Yes              |
| [/services/skin/micro-blading](https://p1-gamma-nine.vercel.app/services/skin/micro-blading)                                       | Skin          | Semi-Permanent Make-up Treatment (Microblading) | Registry | Read topic and open preselected consultation | P25 · registry | Yes              |
| [/services/skin/bb-glow](https://p1-gamma-nine.vercel.app/services/skin/bb-glow)                                                   | Skin          | Permanent Make-up Treatment (BB Glow)           | Registry | Read topic and open preselected consultation | P26 · registry | Yes              |
| [/services/hair](https://p1-gamma-nine.vercel.app/services/hair)                                                                   | Hair          | Hair                                            | Registry | Explore service and open consultation        | P27 · registry | Yes              |
| [/services/hair/prp-hair-loss-treatment](https://p1-gamma-nine.vercel.app/services/hair/prp-hair-loss-treatment)                   | Hair          | Advanced PRP for Hair Loss Treatment            | Registry | Read topic and open preselected consultation | P28 · registry | Yes              |
| [/services/hair/hair-regrowth-treatment](https://p1-gamma-nine.vercel.app/services/hair/hair-regrowth-treatment)                   | Hair          | Hair Regrowth Treatment                         | Registry | Read topic and open preselected consultation | P29 · registry | Yes              |
| [/services/hair/hair-transplantation](https://p1-gamma-nine.vercel.app/services/hair/hair-transplantation)                         | Hair          | Hair Transplantation                            | Registry | Read topic and open preselected consultation | P30 · registry | Yes              |
| [/services/hair/hair-loss-treatment](https://p1-gamma-nine.vercel.app/services/hair/hair-loss-treatment)                           | Hair          | Hair Loss Treatment                             | Registry | Read topic and open preselected consultation | P31 · registry | Yes              |
| [/services/hair/dandruff](https://p1-gamma-nine.vercel.app/services/hair/dandruff)                                                 | Hair          | Dandruff                                        | Registry | Read topic and open preselected consultation | P32 · registry | Yes              |
| [/services/laser](https://p1-gamma-nine.vercel.app/services/laser)                                                                 | Laser         | Laser                                           | Registry | Explore service and open consultation        | P33 · registry | Yes              |
| [/services/ayurveda](https://p1-gamma-nine.vercel.app/services/ayurveda)                                                           | Ayurveda      | Ayurveda                                        | Registry | Explore service and open consultation        | P34 · registry | Yes              |
| [/services/ayurveda/panchakarma](https://p1-gamma-nine.vercel.app/services/ayurveda/panchakarma)                                   | Ayurveda      | Panchakarma                                     | Registry | Read topic and open preselected consultation | P35 · registry | Yes              |
| [/services/ayurveda/soundarya-vardhini](https://p1-gamma-nine.vercel.app/services/ayurveda/soundarya-vardhini)                     | Ayurveda      | Soundarya Vardhini                              | Registry | Read topic and open preselected consultation | P36 · registry | Yes              |
| [/services/ayurveda/specialities](https://p1-gamma-nine.vercel.app/services/ayurveda/specialities)                                 | Ayurveda      | Specialities                                    | Registry | Read topic and open preselected consultation | P37 · registry | Yes              |
| [/services/ayurveda/diseases](https://p1-gamma-nine.vercel.app/services/ayurveda/diseases)                                         | Ayurveda      | Diseases                                        | Registry | Read topic and open preselected consultation | P38 · registry | Yes              |
| [/services/ayurveda/de-stress](https://p1-gamma-nine.vercel.app/services/ayurveda/de-stress)                                       | Ayurveda      | De-Stress                                       | Registry | Read topic and open preselected consultation | P39 · registry | Yes              |
| [/services/physiotherapy](https://p1-gamma-nine.vercel.app/services/physiotherapy)                                                 | Physiotherapy | Physiotherapy                                   | Registry | Explore service and open consultation        | P40 · registry | Yes              |

## E-commerce (1)

| Path                                           | Module | Page purpose | Source | Main action                             | Data            | Direct + refresh |
| ---------------------------------------------- | ------ | ------------ | ------ | --------------------------------------- | --------------- | ---------------- |
| [/shop](https://p1-gamma-nine.vercel.app/shop) | Shop   | Storefront   | Static | Filter, explore bottles and add to cart | Catalogue + bag | Yes              |

## Product detail (4)

| Path                                                                       | Module | Page purpose  | Source  | Main action                        | Data             | Direct + refresh |
| -------------------------------------------------------------------------- | ------ | ------------- | ------- | ---------------------------------- | ---------------- | ---------------- |
| [/shop/preview](https://p1-gamma-nine.vercel.app/shop/preview)             | Shop   | Local preview | Static  | Resolve id and show sample artwork | Operations + bag | Yes              |
| [/shop/dewdrop-serum](https://p1-gamma-nine.vercel.app/shop/dewdrop-serum) | Shop   | Dewdrop Serum | Product | Rotate, inspect and choose size    | Catalogue + bag  | Yes              |
| [/shop/silk-oil](https://p1-gamma-nine.vercel.app/shop/silk-oil)           | Shop   | Silk Oil      | Product | Rotate, inspect and choose size    | Catalogue + bag  | Yes              |
| [/shop/dusk-milk](https://p1-gamma-nine.vercel.app/shop/dusk-milk)         | Shop   | Dusk Milk     | Product | Rotate, inspect and choose size    | Catalogue + bag  | Yes              |

## Checkout and payment (2)

| Path                                                             | Module     | Page purpose | Source   | Main action                                       | Data                 | Direct + refresh |
| ---------------------------------------------------------------- | ---------- | ------------ | -------- | ------------------------------------------------- | -------------------- | ---------------- |
| [/payment](https://p1-gamma-nine.vercel.app/payment)             | Healthcare | Payment      | Registry | Preview fixed sample fields without a transaction | P42 · registry       | Yes              |
| [/shop/checkout](https://p1-gamma-nine.vercel.app/shop/checkout) | Shop       | Checkout     | Static   | Price cart and simulate payment                   | Bag + draft + orders | Yes              |

## Order management (1)

| Path                                                         | Module | Page purpose  | Source | Main action                          | Data   | Direct + refresh |
| ------------------------------------------------------------ | ------ | ------------- | ------ | ------------------------------------ | ------ | ---------------- |
| [/shop/orders](https://p1-gamma-nine.vercel.app/shop/orders) | Shop   | Order history | Static | Inspect, track and download invoices | Orders | Yes              |

## Administration (13)

| Path                                                                         | Module | Page purpose  | Source | Main action                                | Data                       | Direct + refresh |
| ---------------------------------------------------------------------------- | ------ | ------------- | ------ | ------------------------------------------ | -------------------------- | ---------------- |
| [/admin](https://p1-gamma-nine.vercel.app/admin)                             | Admin  | Access        | Static | Choose fictional role                      | Tab session                | Yes              |
| [/admin/overview](https://p1-gamma-nine.vercel.app/admin/overview)           | Admin  | Overview      | Module | Explore metrics by date and source         | Orders + operations        | Yes              |
| [/admin/orders](https://p1-gamma-nine.vercel.app/admin/orders)               | Admin  | Orders        | Module | Advance or cancel fulfilment               | Orders                     | Yes              |
| [/admin/payments](https://p1-gamma-nine.vercel.app/admin/payments)           | Admin  | Payments      | Module | Review attempts, approve pending or refund | Orders                     | Yes              |
| [/admin/products](https://p1-gamma-nine.vercel.app/admin/products)           | Admin  | Products      | Module | Edit two bottle variants and archive       | Catalogue                  | Yes              |
| [/admin/inventory](https://p1-gamma-nine.vercel.app/admin/inventory)         | Admin  | Inventory     | Module | Check availability and adjust counts       | Catalogue + orders         | Yes              |
| [/admin/consultations](https://p1-gamma-nine.vercel.app/admin/consultations) | Admin  | Consultations | Module | Assign and confirm requests                | Visits                     | Yes              |
| [/admin/calendar](https://p1-gamma-nine.vercel.app/admin/calendar)           | Admin  | Calendar      | Module | Review and reschedule slots                | Visits                     | Yes              |
| [/admin/consent](https://p1-gamma-nine.vercel.app/admin/consent)             | Admin  | Consent       | Module | Inspect decisions and append withdrawals   | Consent events             | Yes              |
| [/admin/customers](https://p1-gamma-nine.vercel.app/admin/customers)         | Admin  | Customers     | Module | Review linked activity by profile          | Profiles + orders + visits | Yes              |
| [/admin/reports](https://p1-gamma-nine.vercel.app/admin/reports)             | Admin  | Reports       | Module | Filter, print and export CSV               | Orders + operations        | Yes              |
| [/admin/activity](https://p1-gamma-nine.vercel.app/admin/activity)           | Admin  | Activity      | Module | Read local activity                        | Events                     | Yes              |
| [/admin/settings](https://p1-gamma-nine.vercel.app/admin/settings)           | Admin  | Settings      | Module | Change preferences and reset data          | Settings                   | Yes              |

## Legal and supporting (2)

| Path                                                 | Module     | Page purpose       | Source   | Main action                     | Data           | Direct + refresh |
| ---------------------------------------------------- | ---------- | ------------------ | -------- | ------------------------------- | -------------- | ---------------- |
| [/privacy](https://p1-gamma-nine.vercel.app/privacy) | Healthcare | Privacy Policy     | Registry | Read policy availability notice | P49 · registry | Yes              |
| [/terms](https://p1-gamma-nine.vercel.app/terms)     | Healthcare | Terms & Conditions | Registry | Read terms availability notice  | P50 · registry | Yes              |

## States within a page

- [Consultation](https://p1-gamma-nine.vercel.app/#consult) and family fragments such as [Skin](https://p1-gamma-nine.vercel.app/#consult-P12) select sections.
- [Payment step](https://p1-gamma-nine.vercel.app/shop/checkout?step=payment) requires a cart. The step parameter also accepts cart, delivery, shipping, processing and result. Processing and result need an existing local order id.
- [Tracking](https://p1-gamma-nine.vercel.app/shop/orders?view=tracking) and [confirmation](https://p1-gamma-nine.vercel.app/shop/orders?view=confirmation) can use the latest order or an example without an id. Follow the link from a saved order for an exact match.
- `/shop/preview?id=<local-slug>` requires a product in this browser.

Queries, fragments, modal states, error documents (404.html and _not-found.html), Next.js assets, route payloads and static media do not add application routes.
