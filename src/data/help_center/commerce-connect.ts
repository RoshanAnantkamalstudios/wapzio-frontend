import { Store } from "lucide-react";

import type { HelpCategory } from "./types";

const UPDATED = "2026-09-19";

/**
 * Connecting a store to Commerce, per platform.
 *
 * Every screen name, field label, scope and URL in here is the one the product
 * actually shows — the copy was written against the running panel, not from the
 * plan document, because a guide that names a button that no longer exists costs
 * more support time than no guide at all.
 */
export const COMMERCE_CONNECT_CATEGORY: HelpCategory = {
  slug: "commerce-connect-store",
  title: "Connect Your Store",
  description: "Bring carts and orders from Shopify, WooCommerce or your own website into Wapzio.",
  metaDescription:
    "Connect Shopify, WooCommerce or a custom website to Wapzio Commerce so abandoned carts and orders reach WhatsApp. Scopes, plugin, ingest API and signing.",
  icon: Store,
  articles: [
    {
      slug: "how-commerce-works",
      title: "How Commerce works on Wapzio",
      summary:
        "What Commerce does, the five screens it lives on, and everything you need ready before you connect a store.",
      updated: UPDATED,
      tags: ["Overview", "Before you start"],
      sections: [
        {
          blocks: [
            {
              kind: "text",
              body: [
                "Commerce connects your online store to your WhatsApp number. Your store tells Wapzio when a shopper leaves a cart and when an order changes, and Wapzio sends the WhatsApp message for it — a cart reminder with a button back to the same cart, an order confirmation, a shipping update with tracking, a Cash on Delivery confirmation the shopper can accept or cancel with one tap.",
                "Nothing is sent from your phone and nothing is typed by hand. You approve the message copy once as a WhatsApp template, decide when each message goes out, and Commerce does the rest.",
              ],
            },
            {
              kind: "note",
              tone: "info",
              title: "Commerce is per store",
              body: [
                "Reminders, order messages, limits and quiet hours are all configured per store, so a brand with two storefronts can chase carts differently on each.",
              ],
            },
          ],
        },
        {
          heading: "The journey, end to end",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "A shopper fills a cart and leaves",
                  body: [
                    "Your store sends the cart to Wapzio — items, total, and the shopper's phone number. It appears under Commerce → Abandoned Carts.",
                  ],
                },
                {
                  title: "Wapzio waits, then reminds",
                  body: [
                    "Your recovery flow decides the wait (20 minutes, 3 hours, a day — up to five reminders) and which approved template goes out. The message carries a button that opens that shopper's own cart again.",
                  ],
                },
                {
                  title: "The shopper pays",
                  body: [
                    "The order arrives from your store, the cart is marked Recovered, and every remaining reminder for it stops. Nobody who has already bought is chased.",
                  ],
                },
                {
                  title: "The order moves",
                  body: [
                    "Placed, Cash on Delivery confirmation, shipped with tracking, cancelled, a feedback request, and a reorder nudge later — each one is a message you switch on per store.",
                  ],
                },
              ],
            },
          ],
        },
        {
          heading: "Where each part lives in the panel",
          blocks: [
            {
              kind: "table",
              columns: ["Screen", "What you do there"],
              rows: [
                ["Commerce → Stores", "Connect a store, see whether it is healthy, copy its ingest URL, download the WooCommerce plugin, rotate its token."],
                ["Commerce → Abandoned Carts", "Every captured cart, its shopper, and exactly which reminders were sent, skipped or failed."],
                ["Commerce → Recovery Flows", "The reminder ladder: delays, templates, discount codes, quiet hours and limits."],
                ["Commerce → Order Messages", "One row per order event — placed, COD, shipped, cancelled, feedback, reorder — with its template and timing."],
                ["Commerce → Reports", "Carts captured, messages delivered, clicks, recovered revenue, and what the messages cost."],
              ],
            },
          ],
        },
        {
          heading: "Before you connect anything",
          blocks: [
            {
              kind: "bullets",
              items: [
                "A WhatsApp Business API number already live on Wapzio. If you are not there yet, start with Quick-start & Onboarding.",
                "Admin access to your store — Shopify admin, WordPress admin, or the developer who owns your custom site.",
                "A checkout that collects a phone number. A cart with no number cannot be messaged, and this is the single most common reason a store captures carts but sends nothing.",
                "At least one approved WhatsApp template for the message you want to send first. Templates are approved by Meta, not by Wapzio, so start them early.",
              ],
            },
            {
              kind: "note",
              tone: "tip",
              title: "Suggested order of work",
              body: [
                "Connect the store first, confirm a real cart appears under Abandoned Carts, and only then build the templates and the flow. A cart on screen proves the plumbing before you spend time on copy.",
              ],
            },
          ],
        },
        {
          heading: "What it costs to send",
          blocks: [
            {
              kind: "text",
              body: [
                "WhatsApp charges per message, and the price depends on the template category. Cart reminders, feedback requests and reorder nudges are marketing. Order confirmations, shipping updates and COD confirmations are utility, which is cheaper and is not blocked when a shopper has already had a lot of marketing that month.",
                "Commerce → Reports shows the spend per store, so you can see the cost against the recovered revenue rather than guessing.",
              ],
            },
          ],
        },
      ],
    },
    {
      slug: "connect-shopify-store",
      title: "Connect a Shopify store",
      summary:
        "Create a custom app in Shopify, copy its token, and let Wapzio register the cart and order webhooks for you.",
      updated: UPDATED,
      tags: ["Shopify"],
      sections: [
        {
          blocks: [
            {
              kind: "text",
              body: [
                "Shopify needs one custom app so it can hand Wapzio a token. Once the store is saved, Wapzio registers the cart and order webhooks on your shop itself — you never paste a webhook URL by hand.",
              ],
            },
            {
              kind: "note",
              tone: "info",
              title: "You will need",
              body: [
                "Shopify admin access, and around ten minutes. The Admin API access token is shown exactly once, so keep the tab open until it is pasted into Wapzio.",
              ],
            },
          ],
        },
        {
          heading: "Step 1 — Create the custom app in Shopify",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Open app development",
                  body: [
                    "In your Shopify admin, click Settings (bottom left) → Apps and sales channels → Develop apps.",
                    "If this is your first custom app, click Allow custom app development and confirm.",
                  ],
                },
                {
                  title: "Create the app",
                  body: ["Click Create an app, name it Wapzio, and create it."],
                },
                {
                  title: "Choose the permissions",
                  body: [
                    "Open Configuration → Admin API integration → Configure, and tick these scopes:",
                  ],
                  blocks: [
                    {
                      kind: "table",
                      columns: ["Scope", "Why Wapzio needs it"],
                      rows: [
                        ["read_orders", "Read the order behind a checkout, so a paid cart stops being chased."],
                        ["write_orders", "Tag an order when a shopper confirms or cancels a Cash on Delivery order."],
                        ["read_customers", "Read the shopper's name and phone number, so the message can be addressed and delivered."],
                        ["read_products", "Read item names and images for the message copy."],
                      ],
                    },
                    {
                      kind: "note",
                      tone: "info",
                      body: [
                        "Some admins also list read_checkouts. Tick it if you see it; abandoned checkouts reach Wapzio either way, and newer stores no longer show that scope at all.",
                      ],
                    },
                  ],
                },
                {
                  title: "Save and install",
                  body: [
                    "Click Save, then Install app on the app's overview page.",
                  ],
                },
                {
                  title: "Copy the two credentials",
                  body: [
                    "Under API credentials, click Reveal token once and copy the Admin API access token — it starts with shpat_ and is never shown again.",
                    "Copy the API secret key from the same screen. Wapzio uses it to prove that an incoming webhook really came from Shopify.",
                  ],
                },
              ],
            },
          ],
        },
        {
          heading: "Step 2 — Add the store in Wapzio",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Open the form",
                  body: ["Go to Commerce → Stores → Add store and keep the Shopify tab selected."],
                },
                {
                  title: "Fill it in",
                  blocks: [
                    {
                      kind: "table",
                      columns: ["Field", "What to enter"],
                      rows: [
                        ["Store name", "Whatever you call this shop internally. It appears on the store picker everywhere else in Commerce."],
                        ["Shop domain", "my-shop.myshopify.com — the .myshopify.com address, not your custom domain."],
                        ["Admin API access token", "The shpat_… token you just copied."],
                        ["API secret key", "The API secret key from the same screen. Optional, but without it webhooks are accepted unverified."],
                        ["Checkout used by this store", "Shopify's own checkout unless you use GoKwik, Shiprocket or another third-party checkout — see the note below."],
                      ],
                    },
                  ],
                },
                {
                  title: "Click Connect store",
                  body: [
                    "Wapzio verifies the token against your shop and registers its webhooks. The card then reads 6 of 6 registered.",
                  ],
                },
              ],
            },
            {
              kind: "note",
              tone: "warn",
              title: "If your checkout is not Shopify's",
              body: [
                "A third-party checkout owns the cart, so Shopify's own cart webhooks may never fire and Abandoned Carts stays empty. Say so in the Checkout used by this store field, then copy the Ingest URL from the store card and have your checkout provider post carts there — the Connect a custom website guide covers the payload.",
              ],
            },
          ],
        },
        {
          heading: "Step 3 — Prove it works",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Abandon a cart yourself",
                  body: [
                    "On your storefront, add an item, start checkout, fill in your own name and phone number, and close the tab without paying.",
                    "Within a minute the cart appears under Commerce → Abandoned Carts with your number on it.",
                  ],
                },
                {
                  title: "Place a test order",
                  body: [
                    "Complete a small order. The cart flips to Recovered and the order shows up for the order messages.",
                  ],
                },
              ],
            },
            {
              kind: "note",
              tone: "warn",
              title: "Carts arriving with no phone number?",
              body: [
                "Shopify withholds shopper name, email and phone from apps that have not been granted protected customer data access. Open Settings → Apps and sales channels → Develop apps → your app → API access, and request the customer data fields. Development and trial stores can withhold them regardless of scopes.",
              ],
            },
          ],
        },
        {
          heading: "Keeping it healthy",
          blocks: [
            {
              kind: "bullets",
              items: [
                "The store card shows the webhook count. If it is lower than 6 of 6, click Re-sync — that re-registers whatever Shopify dropped.",
                "Changing the app's scopes in Shopify means installing the change and pasting the new token into Wapzio (Edit store).",
                "Rotate token on the card's ⋯ menu issues a fresh ingest token. Do it if the URL has ever been shared outside your team.",
                "Uninstalling the Shopify app stops every cart and order event immediately, including reminders already scheduled.",
              ],
            },
          ],
        },
      ],
    },
    {
      slug: "connect-woocommerce-store",
      title: "Connect a WooCommerce store",
      summary:
        "Add the store, install the Wapzio Connect plugin from its card, and turn on signed requests.",
      updated: UPDATED,
      tags: ["WooCommerce", "WordPress"],
      sections: [
        {
          blocks: [
            {
              kind: "text",
              body: [
                "WooCommerce talks to Wapzio through the Wapzio Connect plugin. The download from your store card already contains that store's connection details, so there is nothing to copy, paste or configure inside WordPress.",
              ],
            },
            {
              kind: "note",
              tone: "info",
              title: "You will need",
              body: ["WordPress admin access with permission to upload a plugin, and about five minutes."],
            },
          ],
        },
        {
          heading: "Step 1 — Add the store in Wapzio",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Open the form",
                  body: ["Commerce → Stores → Add store → WooCommerce."],
                },
                {
                  title: "Enter the store name and URL",
                  body: [
                    "Store URL is your shop's address, for example https://myshop.com.",
                    "Consumer key and consumer secret are optional. They are only used by the Test connection button — the plugin sends carts and orders without them. To create them: WooCommerce → Settings → Advanced → REST API, with Read access. Enter both or neither.",
                  ],
                },
                {
                  title: "Pick the checkout",
                  body: [
                    "Leave Checkout used by this store on WooCommerce's own checkout unless a third-party checkout takes over the cart.",
                  ],
                },
                {
                  title: "Click Connect store",
                  body: ["The store now appears with a Plugin not installed yet note — that is the next step."],
                },
              ],
            },
          ],
        },
        {
          heading: "Step 2 — Install Wapzio Connect",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Download the plugin",
                  body: [
                    "On the store card, open Connection details and click Download plugin. The zip is generated for this store and carries its ingest URL and signing secret inside.",
                  ],
                },
                {
                  title: "Upload it to WordPress",
                  body: [
                    "WordPress admin → Plugins → Add New → Upload Plugin → choose the zip → Install Now → Activate.",
                  ],
                },
                {
                  title: "Save and test",
                  body: [
                    "Go to WooCommerce → Wapzio Connect and click Save & test connection. The plugin announces itself, and the Wapzio store card starts showing the installed version.",
                  ],
                },
              ],
            },
            {
              kind: "note",
              tone: "warn",
              title: "Make the checkout phone number required",
              body: [
                "WooCommerce lets a shopper check out without a phone number, and a cart with no number cannot be messaged. Set the billing phone field to Required (WooCommerce → Settings → Shipping/Checkout fields, or your theme's checkout field settings) before you rely on recovery.",
              ],
            },
          ],
        },
        {
          heading: "Step 3 — Turn on signed requests",
          blocks: [
            {
              kind: "text",
              body: [
                "Wapzio Connect 1.1.0 and later signs every request it sends, so nobody who merely learns your ingest URL can post fake carts to it.",
              ],
            },
            {
              kind: "steps",
              items: [
                {
                  title: "Wait for the green line",
                  body: [
                    "In Connection details → Request signing, the status reads Signed requests verified once a signed cart or order has actually arrived.",
                  ],
                },
                {
                  title: "Switch Only accept signed requests on",
                  body: [
                    "From then on, anything unsigned is refused. If you turn it on before a signed request has arrived, Wapzio warns you and names what will be rejected.",
                  ],
                },
              ],
            },
            {
              kind: "note",
              tone: "tip",
              body: [
                "Still on an older plugin? The card offers Download update, and the version shown next to it tells you where you stand.",
              ],
            },
          ],
        },
        {
          heading: "Step 4 — Prove it works",
          blocks: [
            {
              kind: "bullets",
              items: [
                "Add an item on your shop, start checkout with your own phone number, and abandon it. The cart appears under Commerce → Abandoned Carts.",
                "Place a small real order. The cart flips to Recovered and the order feeds the order messages.",
                "If nothing arrives, open the plugin's settings page again — Save & test connection reports the exact error WordPress got.",
              ],
            },
          ],
        },
      ],
    },
    {
      slug: "connect-custom-store",
      title: "Connect a custom website or CRM",
      summary:
        "Any platform can send carts and orders: post JSON to your store's ingest URL and sign it with the store's secret.",
      updated: UPDATED,
      tags: ["Custom store", "Developer"],
      sections: [
        {
          blocks: [
            {
              kind: "text",
              body: [
                "If your shop is not Shopify or WooCommerce — a custom site, a Laravel or CodeIgniter build, a headless storefront, an in-house CRM — it connects with two HTTP requests: one when a cart changes, one when an order changes. This guide is for whoever maintains that code.",
              ],
            },
            {
              kind: "note",
              tone: "info",
              title: "Hand this page to your developer",
              body: [
                "Everything below is copy-and-paste ready. A working integration is usually an afternoon's work, and most of it is deciding where in your checkout the cart event belongs.",
              ],
            },
          ],
        },
        {
          heading: "Step 1 — Create the store and copy its ingest URL",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Add the store",
                  body: [
                    "Commerce → Stores → Add store → Custom store. Enter the store name, the Currency it sells in (INR), and the Default country code for its shoppers (91).",
                  ],
                },
                {
                  title: "Why those two fields matter",
                  body: [
                    "Shopify and WooCommerce report their own currency; a custom store has to be told. And an Indian checkout usually posts 7709638776 with no country code — WhatsApp cannot deliver to that, so Wapzio prefixes the default. Numbers that already look international are left alone.",
                  ],
                },
                {
                  title: "Copy the ingest URL",
                  body: [
                    "Open Connection details on the new card and copy the Ingest URL. It looks like this:",
                  ],
                  blocks: [
                    {
                      kind: "code",
                      label: "Ingest URL",
                      code: "https://api.wapzio.com/api/ecommerce/webhook/custom/<your-store-token>",
                    },
                    {
                      kind: "note",
                      tone: "warn",
                      body: [
                        "Treat it like a password: the token in the path identifies your store. Keep it on your server, never in browser JavaScript or a mobile app. If it leaks, use Rotate token on the card's ⋯ menu.",
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          heading: "Step 2 — Post the cart",
          blocks: [
            {
              kind: "text",
              body: [
                "Send a cart whenever it changes in a way worth reminding about: an item added, the checkout form filled in, payment started and not finished. Posting the same cart_id again updates that one cart instead of creating another.",
              ],
            },
            {
              kind: "code",
              label: "POST to the ingest URL — cart",
              language: "json",
              code: `{
  "event": "cart_updated",
  "cart_id": "CART-10432",
  "phone": "919876543210",
  "email": "asha@example.com",
  "first_name": "Asha",
  "currency": "INR",
  "total": 1559,
  "checkout_url": "https://myshop.com/cart/recover/CART-10432",
  "whatsapp_opt_in": true,
  "consent_text": "Send me order updates on WhatsApp",
  "items": [
    {
      "product_id": "SKU-91",
      "title": "Cast Iron Kadai 10 inch",
      "quantity": 1,
      "price": 1499,
      "url": "https://myshop.com/product/cast-iron-kadai-10",
      "image_url": "https://myshop.com/img/kadai.webp"
    }
  ]
}`,
            },
            {
              kind: "table",
              columns: ["Field", "Required", "Notes"],
              rows: [
                ["cart_id", "Yes", "Your own id for this cart. The same value later updates the same cart. id, token and cart_key are accepted too."],
                ["phone", "Yes, in practice", "The shopper's number. Without it the cart is stored but can never be messaged. mobile, customer.phone and customer.mobile are accepted."],
                ["total", "Yes", "Cart value as a number, no currency symbol. subtotal is accepted."],
                ["currency", "Recommended", "Falls back to the store's currency."],
                ["checkout_url", "Recommended", "The link the reminder button opens. Make it restore the cart, or point at a pay page for that order. cart_url and recovery_url are accepted."],
                ["first_name / email", "Recommended", "Used in the message copy and to match the shopper to a contact."],
                ["whatsapp_opt_in", "Recommended", "true when the shopper ticked a consent box. Pair it with consent_text, the exact wording they saw."],
                ["items[]", "Recommended", "title, quantity, price, url, image_url. qty, name and unit_price are accepted."],
              ],
            },
            {
              kind: "note",
              tone: "warn",
              title: "Never put order_id or order_number in a cart payload",
              body: [
                "Wapzio reads the event type from the body, and anything carrying an order id or order number is treated as an order, not a cart. A cart posted with those fields silently becomes an order event.",
              ],
            },
          ],
        },
        {
          heading: "Step 3 — Post the order",
          blocks: [
            {
              kind: "text",
              body: [
                "Post an order event when payment succeeds and again at every stage change. The order_placed event is what stops the cart reminders, so send it as soon as payment is confirmed — including from your payment gateway's webhook, not only from the browser redirect.",
              ],
            },
            {
              kind: "code",
              label: "POST to the same ingest URL — order",
              language: "json",
              code: `{
  "event": "order_placed",
  "order_id": "10871",
  "order_number": "KK-20260917-A8B838",
  "cart_id": "CART-10432",
  "phone": "919876543210",
  "first_name": "Asha",
  "currency": "INR",
  "total": 1559,
  "payment_method": "prepaid",
  "financial_status": "paid",
  "items": [
    { "title": "Cast Iron Kadai 10 inch", "quantity": 1, "price": 1499 }
  ]
}`,
            },
            {
              kind: "table",
              columns: ["event", "When to send it", "What Wapzio does"],
              rows: [
                ["order_placed", "Payment confirmed, or a Cash on Delivery order accepted by your shop.", "Closes the matching cart as Recovered, stops its reminders, and sends the Order placed or COD confirmation message."],
                ["order_shipped", "You hand the parcel to the courier. order_fulfilled works too.", "Sends the shipping update. Include tracking_number, tracking_url and tracking_company for the copy."],
                ["order_delivered", "The courier marks it delivered.", "Sends the delivered message, and starts the feedback timer if that message is on."],
                ["order_cancelled", "Your shop cancels the order.", "Sends the cancellation message. Never revives cart reminders."],
              ],
            },
            {
              kind: "bullets",
              items: [
                "Send cart_id on the order when you have it. Wapzio also matches on the phone number, but the cart id is exact.",
                "payment_method: \"cod\" (or cod: true) is what triggers the Cash on Delivery confirmation with its Confirm and Cancel buttons.",
                "Posting order_placed twice for one order is safe — the second one is recognised and not messaged again.",
              ],
            },
          ],
        },
        {
          heading: "Step 4 — Sign every request",
          blocks: [
            {
              kind: "text",
              body: [
                "Two headers turn your ingest URL from a secret address into a verified sender. Reveal the store's signing secret under Connection details → Request signing → Show signing secret.",
              ],
            },
            {
              kind: "table",
              columns: ["Header", "Value"],
              rows: [
                ["X-Wapzio-Timestamp", "Current time in unix seconds. More than five minutes out and the request is refused."],
                ["X-Wapzio-Signature", "sha256= followed by HMAC-SHA256 of \"<timestamp>.<exact request body>\", keyed with the signing secret."],
              ],
            },
            {
              kind: "code",
              label: "Node.js",
              language: "javascript",
              code: `const body = JSON.stringify(cart);
const timestamp = Math.floor(Date.now() / 1000).toString();
const signature = "sha256=" + crypto
  .createHmac("sha256", SIGNING_SECRET)
  .update(\`\${timestamp}.\${body}\`)
  .digest("hex");

await fetch(INGEST_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Wapzio-Timestamp": timestamp,
    "X-Wapzio-Signature": signature,
  },
  body, // the exact string that was signed
});`,
            },
            {
              kind: "code",
              label: "PHP",
              language: "php",
              code: `$body      = json_encode($cart);
$timestamp = (string) time();
$signature = 'sha256=' . hash_hmac('sha256', $timestamp . '.' . $body, SIGNING_SECRET);

// POST $body with headers:
//   Content-Type: application/json
//   X-Wapzio-Timestamp: $timestamp
//   X-Wapzio-Signature: $signature`,
            },
            {
              kind: "note",
              tone: "warn",
              title: "Sign the bytes you send",
              body: [
                "Build the JSON string once, sign that string, and send that same string. Re-encoding the object for the request — a different key order, different spacing — produces a signature that cannot verify.",
              ],
            },
            {
              kind: "steps",
              items: [
                {
                  title: "Check what Wapzio saw",
                  body: [
                    "Every response tells you where you stand, so log it while you are building:",
                  ],
                  blocks: [
                    {
                      kind: "code",
                      label: "Response",
                      language: "json",
                      code: `{ "success": true, "signature": "verified" }`,
                    },
                    {
                      kind: "table",
                      columns: ["signature", "Meaning"],
                      rows: [
                        ["verified", "Correct. The store card shows Signed requests verified."],
                        ["not_signed", "The two headers were missing. Accepted for now, refused once you require signing."],
                        ["invalid", "The headers were there but did not match; signature_error says why."],
                      ],
                    },
                  ],
                },
                {
                  title: "Then make it mandatory",
                  body: [
                    "Once the store card reads Signed requests verified, switch Only accept signed requests on. Unsigned posts are refused from then on.",
                  ],
                },
              ],
            },
          ],
        },
        {
          heading: "Step 5 — Make delivery reliable",
          blocks: [
            {
              kind: "text",
              body: [
                "A cart event that never arrives is a reminder that never sends, and a shopper waiting on a checkout page should never wait on Wapzio. These four habits are what separate an integration that works on the demo from one that works on a bad Tuesday.",
              ],
            },
            {
              kind: "bullets",
              items: [
                "Never block checkout on the call. Write the event to a table of your own, answer the shopper, and send it after the response — or from a queue worker.",
                "Retry failures with a backoff (a minute, two, four…) and keep each order's events in order, so a retried order_placed cannot land after the shipping update that followed it.",
                "Before sending a queued cart event, check the order is still unpaid. A cart event delivered late, after payment, starts reminders for someone who already bought.",
                "Set a short timeout (five seconds is plenty) and send a User-Agent your logs can recognise, for example MyShop-Wapzio/1.0. Requests with no agent at all can be refused by the API's bot protection.",
              ],
            },
            {
              kind: "note",
              tone: "tip",
              title: "What to watch while testing",
              body: [
                "Commerce → Abandoned Carts shows the cart, the shopper, and every reminder sent, skipped or failed for it. Commerce → Stores shows the last event received and whether it was signed. Between them you can tell a payload problem from a template problem without reading a single log file.",
              ],
            },
          ],
        },
      ],
    },
  ],
};
