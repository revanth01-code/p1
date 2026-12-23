# Evaluate the demo

[Start at the deployment](https://p1-gamma-nine.vercel.app/) or use the [local setup](../README.md#run-locally). Keep one browser profile and one origin throughout. Opening the shop on localhost and administration on Vercel creates two independent demonstrations.

## 1. Explore care

On the homepage, open the service directory. Preview a family, follow its title and open a related topic. Try rotating a model, zooming and resetting. A still image is expected when reduced motion or device capability rules disable WebGL.

| Desktop                                  | Phone                         |
| ---------------------------------------- | ----------------------------- |
| ![Healthcare introduction](desktop.webp) | ![Phone homepage](phone.webp) |

[Directory](directory.webp) · [Skin](detail0.webp) · [Hair follicle](images/hair.webp) · [Laser handpiece](images/laser.webp) · [Knee](images/knee.webp)

## 2. Place a sample order

1. Open **Shop** at `/shop`. Choose Dewdrop Serum, select a size and add it to the cart.
2. Review quantities and continue to checkout. Choose Mira Sample and Standard shipping. Leave the coupon empty for an easy comparison.
3. Choose UPI, a sample option and Success. Simulate the order. Record the order ID and transaction reference, then download the sample invoice.
4. Open order tracking from the result. Leave this tab open.

| Catalogue                       | Product                              | Bag                              |
| ------------------------------- | ------------------------------------ | -------------------------------- |
| ![Storefront](images/shop.webp) | ![Serum detail](images/product.webp) | ![Mobile cart](images/cart.webp) |

| Payment choices                           | Result                                        | Tracking                                |
| ----------------------------------------- | --------------------------------------------- | --------------------------------------- |
| ![Simulated methods](images/payment.webp) | ![Sample confirmation](images/confirmed.webp) | ![Delivery steps](images/tracking.webp) |

## 3. Verify the handoff

1. In a second tab open `/admin` and choose **Administrator**. No password is required. In Overview select **Browser only**. Repeat that source selection when changing modules.
2. Open Orders and search for the saved ID. Open the reference and advance to Confirmed. Check the first tab for the updated tracking step. Reload to check persistence.
3. In Payments find the matching transaction. For a second purchase, simulate Failed, retry and choose Success. Inspect the linked attempts. Only the successful record should add revenue.
4. In Products change a price and revisit the storefront. Existing invoices retain the old snapshot. Check stock before and after a new purchase.

![Overview with seeded examples](admin-1440.png)

[Order management](images/orders.webp) · [Phone workspace](admin-390.png)

## 4. Schedule a fictional visit

1. Return to `/#consult`. Choose **Use sample details**, select Mira Sample to reuse the checkout profile, pick a service and select a sample consent decision. Use Accepted to demonstrate withdrawal.
2. Preview the consultation and note the request reference. In Consultations open the matching browser record, select a coordinator and confirm a future slot.
3. Filter Calendar by service. Inspect the day and week, reschedule the slot, then mark the visit completed. Check Customers for the linked order and request.
4. Open Consent, locate the original acceptance and withdraw it. Both events should remain visible. No real booking or legally effective consent was created.

![Consultation queue with read-only examples](images/consultations.webp)

## 5. Inspect results and clean up

In Reports select dates and a report, sort a column and download CSV. In Settings try the theme and currency display. Logout ends the role preview. It leaves the browser records intact. Use the confirmed reset only if everyone using that browser profile agrees to lose those records. Screenshots illustrate separate test sessions, so their identifiers can differ.
