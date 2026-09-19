import { MessageSquareHeart } from "lucide-react";

import type { HelpCategory } from "./types";

const UPDATED = "2026-09-19";

const RECOVERY_LINK = "https://api.wapzio.com/c/{{1}}";

/**
 * Turning a connected store into messages: templates, the reminder ladder, the
 * order updates, and how to prove the whole chain works.
 */
export const COMMERCE_MESSAGES_CATEGORY: HelpCategory = {
  slug: "commerce-cart-order-messages",
  title: "Cart & Order Messages",
  description: "Templates, recovery reminders, COD confirmation and order updates on WhatsApp.",
  metaDescription:
    "Build the WhatsApp templates Commerce needs, set the abandoned-cart reminder ladder, switch on order and COD messages, then test the whole chain.",
  icon: MessageSquareHeart,
  articles: [
    {
      slug: "commerce-whatsapp-templates",
      title: "Create the WhatsApp templates Commerce needs",
      summary:
        "Ready-to-copy message copy for cart reminders, order updates and COD — plus the Meta rules that get templates rejected.",
      updated: UPDATED,
      tags: ["Templates", "Meta approval"],
      sections: [
        {
          blocks: [
            {
              kind: "text",
              body: [
                "WhatsApp will not let anyone send free-form marketing to a shopper who has not written in recently. Every Commerce message is therefore a template: copy you submit once, Meta approves, and Wapzio then fills in the shopper's name, their cart total and their tracking link at send time.",
                "So templates come first. A recovery flow cannot be switched on without one, and Meta's review takes anywhere from a few minutes to a few hours.",
              ],
            },
            {
              kind: "note",
              tone: "info",
              title: "Where you build them",
              body: [
                "Templates → Message Templates → Create template. Commerce only offers you templates that Meta has marked Approved.",
              ],
            },
          ],
        },
        {
          heading: "Pick the right category",
          blocks: [
            {
              kind: "table",
              columns: ["Message", "Category", "Why"],
              rows: [
                ["Cart reminders", "Marketing", "It is a nudge to buy. Needs marketing consent, and WhatsApp limits how much marketing one person receives."],
                ["Order placed, COD confirmation, shipped, delivered, cancelled", "Utility", "It is about an order the shopper made. Cheaper, and it still reaches shoppers who have had a lot of marketing."],
                ["Feedback request, reorder reminder", "Marketing", "Both are promotional, so both respect opt-outs and quiet hours."],
              ],
            },
            {
              kind: "note",
              tone: "warn",
              title: "Do not send order updates as marketing",
              body: [
                "A marketing template about an order costs more and is the one most likely to be blocked by WhatsApp's per-person marketing limit — the shopper then never learns their parcel shipped. Keep order updates in Utility.",
              ],
            },
          ],
        },
        {
          heading: "The rules that cause rejections",
          blocks: [
            {
              kind: "bullets",
              items: [
                "The template name is lowercase letters, numbers and underscores only: cart_reminder_1, order_shipped_update.",
                "The body cannot start or end with a variable. \"{{1}}, your order shipped\" is refused; \"Hi {{1}}, your order shipped.\" is fine.",
                "Variables are numbered from {{1}} with no gaps, in the order they appear.",
                "Button labels carry no emoji and no variables, and stay under 25 characters.",
                "A URL button whose link contains a variable needs a sample of the finished link. Meta opens it, so it has to be a real working address.",
                "Give every variable a realistic sample value. \"Asha\" and \"₹1,559.00\" get approved; \"xxx\" and \"test\" get rejected.",
              ],
            },
          ],
        },
        {
          heading: "Cart reminder — the one with the button back to the cart",
          blocks: [
            {
              kind: "text",
              body: [
                "This is the only Commerce template with a hard requirement: it needs a URL button whose link ends in a variable. That variable is what carries each shopper back to their own cart.",
              ],
            },
            {
              kind: "steps",
              items: [
                {
                  title: "Category and name",
                  body: ["Marketing, named cart_reminder_1. Later reminders can reuse the same copy under cart_reminder_2, cart_reminder_3."],
                },
                {
                  title: "Body",
                  blocks: [
                    {
                      kind: "code",
                      label: "Body",
                      code: `Hi {{1}}, you left {{2}} in your cart at {{3}}.

Your cart total is {{4}}. Tap below to finish checkout — we have saved everything for you.`,
                    },
                    {
                      kind: "table",
                      columns: ["Variable", "Map it to", "Sample"],
                      rows: [
                        ["{{1}}", "Shopper's first name", "Asha"],
                        ["{{2}}", "Name of the first item", "Cast Iron Kadai 10 inch"],
                        ["{{3}}", "Your store name", "Kitchen Kraft"],
                        ["{{4}}", "Cart total with currency", "INR 1,559.00"],
                      ],
                    },
                  ],
                },
                {
                  title: "Button",
                  body: [
                    "Add a URL button labelled Complete my order, and set the URL to the recovery link with a variable on the end:",
                  ],
                  blocks: [
                    {
                      kind: "code",
                      label: "Button URL",
                      code: RECOVERY_LINK,
                    },
                    {
                      kind: "note",
                      tone: "info",
                      body: [
                        "Wapzio fills that variable with a code unique to the shopper's cart, and the link then redirects them to their own checkout. The exact address for your account is shown on Commerce → Recovery Flows, next to any reminder whose template is missing this button.",
                      ],
                    },
                  ],
                },
                {
                  title: "Submit and wait for Approved",
                  body: [
                    "Until Meta approves it, the template does not appear in the Recovery Flows template list.",
                  ],
                },
              ],
            },
            {
              kind: "note",
              tone: "warn",
              title: "No URL button, no recovery",
              body: [
                "A reminder whose template has no URL button with a variable still sends, but the shopper has no way back to their cart. Recovery Flows warns you in amber when the template you picked is missing it.",
              ],
            },
          ],
        },
        {
          heading: "Order messages — copy you can paste",
          blocks: [
            {
              kind: "text",
              body: [
                "All of these are Utility except the last two. The variable names in brackets are what you pick on the Order Messages screen when mapping each placeholder.",
              ],
            },
            {
              kind: "code",
              label: "order_placed_update",
              code: `Hi {{1}}, we have received your order {{2}} for {{3}}.

We will message you here as soon as it ships. Thank you for shopping with {{4}}.`,
            },
            {
              kind: "text",
              body: ["{{1}} first name · {{2}} order number · {{3}} order total · {{4}} store name."],
            },
            {
              kind: "code",
              label: "cod_order_confirmation — add two Quick reply buttons: Confirm order, Cancel order",
              code: `Hi {{1}}, your Cash on Delivery order {{2}} for {{3}} is ready to be packed.

Please confirm below so we can dispatch it today.`,
            },
            {
              kind: "code",
              label: "order_shipped_update",
              code: `Hi {{1}}, good news: your order {{2}} has shipped with {{3}}.

Track it at {{4}} to see when it arrives.`,
            },
            {
              kind: "text",
              body: [
                "{{3}} is the courier name and {{4}} the tracking link. Shopify supplies both from the fulfilment; a custom store sends tracking_company, tracking_number and tracking_url on its order_shipped event. Leave a variable out of the copy if your store cannot provide it — a message reading \"Track it at -\" is worse than no tracking line at all.",
              ],
            },
            {
              kind: "code",
              label: "order_cancelled_update",
              code: `Hi {{1}}, your order {{2}} has been cancelled.

Anything already paid will be refunded to the original payment method. Reply here if this was not expected.`,
            },
            {
              kind: "code",
              label: "order_feedback_request — Marketing",
              code: `Hi {{1}}, we hope order {{2}} arrived safely.

How did we do? Reply with a rating from 1 to 5 — it takes a second and it genuinely helps us.`,
            },
            {
              kind: "code",
              label: "order_reorder_reminder — Marketing, with a URL button to your store",
              code: `Hi {{1}}, running low on {{2}}?

Reordering takes one tap, and we have kept your last order handy at {{3}}.`,
            },
          ],
        },
        {
          heading: "Common approval problems",
          blocks: [
            {
              kind: "faq",
              items: [
                {
                  question: "\"There is already English (US) content for this template\"",
                  answer: [
                    "That name already exists on your WhatsApp account, usually from an earlier attempt. Wapzio now adopts Meta's existing copy when you publish, so the error clears itself — if you actually wanted different copy, submit it under a new name.",
                  ],
                },
                {
                  question: "Rejected for \"variable parameter mismatch\"",
                  answer: [
                    "A sample value is missing, or the numbering has a gap. Every {{n}} needs a sample, and they must run 1, 2, 3 with nothing skipped.",
                  ],
                },
                {
                  question: "Rejected as \"abusive content\" or for policy",
                  answer: [
                    "Usually promotional pressure in a Utility template, or a URL button pointing somewhere Meta cannot open. Move the promotion into a Marketing template and check the sample link loads in a browser.",
                  ],
                },
                {
                  question: "Approved, but not in the Commerce list",
                  answer: [
                    "Commerce only lists templates on the same WhatsApp number as the store's messages, and only ones in a language you send. Re-check the number and the language on the template.",
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      slug: "set-up-cart-recovery",
      title: "Set up abandoned-cart reminders",
      summary:
        "Build the reminder ladder: how long to wait, which template, discount codes, quiet hours and the limits that protect your number.",
      updated: UPDATED,
      tags: ["Recovery Flows"],
      sections: [
        {
          blocks: [
            {
              kind: "text",
              body: [
                "A recovery flow is a ladder of up to five reminders per store. Each rung has a delay, an approved template and, if you want, a discount code. Wapzio sends them in order and stops the moment the shopper pays.",
              ],
            },
            {
              kind: "note",
              tone: "info",
              body: ["Commerce → Recovery Flows, then pick the store at the top. Every setting on this screen belongs to that store."],
            },
          ],
        },
        {
          heading: "Build the ladder",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Set Reminder 1",
                  body: [
                    "Send after (minutes) is counted from the shopper's last activity, so editing the cart pushes it back. Twenty minutes to an hour catches people who were interrupted rather than people who decided against it.",
                    "Pick your approved template under Template.",
                  ],
                },
                {
                  title: "Fill the template's placeholders",
                  body: [
                    "Each {{1}}, {{2}} in the template gets a value from the list — Shopper's first name, Cart total with currency, Name of the first item, Link back to their cart, Your store name, This step's discount code, and so on. Map every one; an unmapped placeholder sends blank.",
                  ],
                },
                {
                  title: "Add a discount code if you want one",
                  body: [
                    "Optional, per reminder. Many stores leave reminder 1 clean and only discount from reminder 2, so they do not pay to discount people who would have returned anyway. The code reaches the message through the This step's discount code variable.",
                  ],
                },
                {
                  title: "Add more reminders",
                  body: [
                    "Add another reminder creates the next rung with double the previous delay as a starting point. Three is a common ladder: 30 minutes, 6 hours, 24 hours. Five is the maximum.",
                  ],
                },
                {
                  title: "Send yourself a test",
                  body: [
                    "Put your own number in Send a test on the right, then click Send this step as a test on any reminder. It uses a sample cart, so no real shopper is touched and no cart changes.",
                  ],
                },
                {
                  title: "Turn recovery on and save",
                  body: [
                    "Flip Recovery is off to on, then Save changes.",
                  ],
                },
              ],
            },
            {
              kind: "note",
              tone: "warn",
              title: "A reminder with no template never sends",
              body: [
                "An enabled rung with an empty Template looks armed on screen and quietly does nothing. Wapzio flags it in grey under the rung — either pick a template or switch that rung off.",
              ],
            },
          ],
        },
        {
          heading: "Quiet hours",
          blocks: [
            {
              kind: "text",
              body: [
                "Set From, To and a Timezone, and anything due inside that window waits until it ends instead of being dropped. A reminder due at 2 a.m. goes out at 8 a.m. rather than never.",
                "Feedback and reorder messages respect the same window. Order confirmations and shipping updates do not — a shopper who just paid expects the confirmation immediately.",
              ],
            },
            {
              kind: "note",
              tone: "warn",
              body: [
                "From and To set to the same time is an empty window: the toggle reads as on while nothing is ever held back. Wapzio warns you in amber when that happens.",
              ],
            },
          ],
        },
        {
          heading: "Limits worth setting properly",
          blocks: [
            {
              kind: "table",
              columns: ["Setting", "What it does"],
              rows: [
                ["Max carts reminded per contact per day", "A shopper who abandons five carts in one afternoon is only chased about this many of them. A cart that has already started its reminders always finishes them. Set it to 2 or 3; set it to 1 and the second cart of the day is skipped for good."],
                ["Minimum cart value", "Below this, reminders cost more than the cart is worth. 0 means no minimum."],
                ["Require marketing consent", "On means only shoppers who agreed to WhatsApp updates are reminded. Keep it on unless your legal position says otherwise — and note your checkout must send that consent for anyone to qualify."],
                ["Stop when the order arrives", "Always on, not switchable. A shopper who has paid never gets another reminder."],
              ],
            },
            {
              kind: "note",
              tone: "tip",
              title: "Skipped is final for that cart",
              body: [
                "When a cart is skipped for hitting the daily cap, that decision sticks — raising the cap afterwards does not go back and remind the cart that was already skipped. Set the cap before a campaign, not during it.",
              ],
            },
          ],
        },
        {
          heading: "Watching it work",
          blocks: [
            {
              kind: "bullets",
              items: [
                "Commerce → Abandoned Carts lists every cart with its status and, when you open one, exactly which reminders were sent, skipped or failed — and why.",
                "Commerce → Reports shows the funnel: captured, had a phone number, messaged, delivered, clicked, recovered — plus which reminder gets credited for the recovery.",
                "A cart that turns Recovered after a reminder is the number to care about. The credited column tells you whether reminder 1 or reminder 3 is earning its cost.",
              ],
            },
          ],
        },
      ],
    },
    {
      slug: "set-up-order-messages",
      title: "Set up order updates and COD confirmation",
      summary:
        "One row per order event: what fires when, the Cash on Delivery buttons, tracking variables and Shopify order tagging.",
      updated: UPDATED,
      tags: ["Order Messages", "COD"],
      sections: [
        {
          blocks: [
            {
              kind: "text",
              body: [
                "Order messages are the updates a shopper expects after buying. Each event is one row on Commerce → Order Messages: switch it on, choose an approved template, map its placeholders, and set how long after the event it should go out.",
              ],
            },
            {
              kind: "note",
              tone: "info",
              body: ["Pick the store at the top of the screen first — these settings are per store, like recovery."],
            },
          ],
        },
        {
          heading: "What each event means",
          blocks: [
            {
              kind: "table",
              columns: ["Event", "When it fires"],
              rows: [
                ["Order placed", "A prepaid order comes in."],
                ["COD confirmation", "A Cash on Delivery order comes in. Send it with Confirm and Cancel buttons so the shopper can settle it in one tap."],
                ["COD reminder", "The shopper has tapped neither button after the delay you set."],
                ["Order shipped", "The order is fulfilled. Put the tracking variables in this copy."],
                ["Order cancelled", "Your store cancels the order. Never sent when the shopper cancelled it themselves — they already know."],
                ["Feedback request", "Some time after the order ships, asking how it went. Skipped for anyone who replied STOP or declined WhatsApp updates."],
                ["Reorder reminder", "Weeks later, inviting them to buy again. Also skipped for opted-out shoppers."],
              ],
            },
            {
              kind: "note",
              tone: "info",
              body: [
                "Feedback and reorder are marked Promotional on the screen: they respect opt-outs and are held back by the store's quiet hours. The rest go out as soon as they are due.",
              ],
            },
          ],
        },
        {
          heading: "Cash on Delivery, end to end",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Use a template with two Quick reply buttons",
                  body: [
                    "Label them Confirm order and Cancel order. Quick reply, not URL — the shopper's tap comes back to Wapzio as their answer.",
                  ],
                },
                {
                  title: "Decide what each tap does",
                  body: [
                    "Under the COD section, set When they tap Confirm and When they tap Cancel. Each can send a follow-up message so the shopper sees their tap registered.",
                  ],
                },
                {
                  title: "Set the reminder",
                  body: [
                    "COD reminder chases the silent ones. A few hours is usually right — long enough that they had a chance to see it, short enough to still pack the parcel today.",
                  ],
                },
                {
                  title: "Tag the order in Shopify (optional)",
                  body: [
                    "Turn Tag the order in Shopify on and set the tag for Confirm and for Cancel — cod-confirmed and cod-cancelled, for instance. Your packing team can then filter by it without ever opening Wapzio.",
                  ],
                },
              ],
            },
            {
              kind: "note",
              tone: "tip",
              body: [
                "The order's COD state is visible in Wapzio too: Awaiting reply, Confirmed, Cancelled by shopper or No reply.",
              ],
            },
          ],
        },
        {
          heading: "Tracking in the shipped message",
          blocks: [
            {
              kind: "text",
              body: [
                "Three variables carry the tracking: Courier name, Tracking / AWB number and Tracking link. Where they come from depends on the platform.",
              ],
            },
            {
              kind: "table",
              columns: ["Platform", "Where tracking comes from"],
              rows: [
                ["Shopify", "The fulfilment you create. Fill in the tracking number and courier when you mark the order as fulfilled, and it flows through automatically."],
                ["WooCommerce", "Whatever your shipping plugin writes onto the order, sent by Wapzio Connect."],
                ["Custom store", "The tracking_company, tracking_number and tracking_url fields on your order_shipped event."],
              ],
            },
            {
              kind: "note",
              tone: "warn",
              body: [
                "Only put a tracking variable in the copy if your store really sends it. Otherwise the shopper receives \"Track it at -\", which reads like a broken system — use a second template without the tracking line for stores that cannot supply it.",
              ],
            },
          ],
        },
        {
          heading: "Before you rely on it",
          blocks: [
            {
              kind: "bullets",
              items: [
                "Each row has its own test send — put your number in Send a test and fire that one event.",
                "Then do it for real: place a small order on your own store, mark it fulfilled, and watch the two messages arrive on your phone.",
                "The recent sends list at the bottom of the screen shows the last messages per event with their status, so a failure is visible without leaving the page.",
              ],
            },
          ],
        },
      ],
    },
    {
      slug: "test-and-fix-commerce",
      title: "Test everything, and fix what goes wrong",
      summary:
        "A ten-minute end-to-end check, and the fix for every failure Commerce can show you — from silent carts to Meta error 131049.",
      updated: UPDATED,
      tags: ["Testing", "Troubleshooting"],
      sections: [
        {
          heading: "The ten-minute end-to-end check",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Abandon a cart with your own number",
                  body: [
                    "Add an item on your storefront, start checkout, enter your own name and phone, then close the tab. Within a minute the cart shows up under Commerce → Abandoned Carts with your number on it.",
                  ],
                },
                {
                  title: "Get the reminder",
                  body: [
                    "Either wait out reminder 1's delay, or temporarily set it to 1 minute. The message arrives on your phone with a working button back to your cart.",
                  ],
                },
                {
                  title: "Pay",
                  body: [
                    "Complete the order. The cart flips to Recovered, remaining reminders stop, and the order message arrives.",
                  ],
                },
                {
                  title: "Ship it",
                  body: [
                    "Mark the order fulfilled with a tracking number. The shipped message arrives with the tracking line filled in.",
                  ],
                },
                {
                  title: "Try a COD order",
                  body: [
                    "Place one with Cash on Delivery, tap Confirm on your phone, and check the order picks up its confirmation (and its Shopify tag, if you set one).",
                  ],
                },
                {
                  title: "Put the delays back",
                  body: ["Return reminder 1 to its real delay and save. A one-minute reminder in production feels like a bot."],
                },
              ],
            },
          ],
        },
        {
          heading: "No carts are arriving at all",
          blocks: [
            {
              kind: "table",
              columns: ["Check", "Fix"],
              rows: [
                ["Store card status", "Shopify: the webhook count should read 6 of 6 — click Re-sync if it is lower. WooCommerce: the plugin version should be shown, otherwise install or activate it."],
                ["Third-party checkout", "GoKwik, Shiprocket and similar own the cart, so the platform's cart webhooks never fire. Post carts to the store's ingest URL from the checkout provider instead."],
                ["Last event received", "Connection details shows when the store last sent anything. Nothing ever? The plugin or your code has not reached Wapzio — a firewall or a wrong URL."],
                ["Shopify app still installed", "Uninstalling the custom app silently ends every event."],
              ],
            },
          ],
        },
        {
          heading: "Carts arrive but nothing is sent",
          blocks: [
            {
              kind: "table",
              columns: ["What the cart says", "What it means and what to do"],
              rows: [
                ["No phone number on the cart", "Your checkout is not collecting one, or is not sending it. Make the checkout phone field required. On Shopify, also request protected customer data access for the app."],
                ["Skipped — no marketing consent", "Require marketing consent is on and this shopper never agreed. Send whatsapp_opt_in from your checkout, or turn the requirement off if your legal position allows."],
                ["Skipped — daily message cap reached", "The shopper hit Max carts reminded per contact per day. Raise it for future carts; the skip on this cart is final."],
                ["Skipped — below minimum cart value", "Minimum cart value is above this cart's total."],
                ["Skipped — quiet hours", "It is waiting for the window to end, not lost."],
                ["Reminder is on, nothing scheduled", "That rung has no template. Pick one, or switch the rung off."],
                ["Recovery is off", "The master toggle at the top of Recovery Flows."],
              ],
            },
          ],
        },
        {
          heading: "A message failed — what Meta's codes mean",
          blocks: [
            {
              kind: "table",
              columns: ["Code", "Meaning", "What to do"],
              rows: [
                ["131049", "WhatsApp is protecting this person from too much marketing this period, so the message was not delivered.", "Nothing is broken. Send order updates as Utility templates, which this limit does not apply to, and space marketing further apart."],
                ["131050", "The shopper has opted out of marketing from your number.", "Only utility and service messages will reach them. Wapzio already skips them for promotional events."],
                ["131026", "The number cannot receive WhatsApp messages.", "Usually a landline, a mistyped number, or a country code missing. Set the store's default country code."],
                ["132000 / 132012", "The template's variables do not match what was sent.", "Re-open the flow and map every placeholder; re-check the template was not edited on Meta afterwards."],
                ["470 / re-engagement", "The 24-hour window closed for a free-form reply.", "Reply with a template instead."],
              ],
            },
            {
              kind: "note",
              tone: "tip",
              body: [
                "Hover the red failed icon on any message in the inbox and Wapzio shows Meta's own reason for that send, code included — you do not need to read a log file to find out why one message failed.",
              ],
            },
          ],
        },
        {
          heading: "Signing and security problems",
          blocks: [
            {
              kind: "table",
              columns: ["Status on the store card", "Cause", "Fix"],
              rows: [
                ["Signed requests are failing", "The signature did not verify. The reason is printed next to it.", "Sign the exact string \"<timestamp>.<body>\" with the store's secret, send that same body, and keep the server clock within five minutes of real time."],
                ["Unsigned requests are still arriving", "Requests are reaching Wapzio without the two headers.", "Add them in your code, or update Wapzio Connect to 1.1.0 or later, which signs automatically."],
                ["Signed requests verified", "Everything is correct.", "Now switch Only accept signed requests on, so an ingest URL alone is no longer enough to post carts."],
              ],
            },
            {
              kind: "bullets",
              items: [
                "Rotate token on the store card's ⋯ menu if the ingest URL or secret was ever shared outside your team. Re-download the WooCommerce plugin afterwards, or update the URL in your code — the old one stops working immediately.",
                "Never put the ingest URL or signing secret in browser JavaScript, a mobile app, or a public repository. Both belong on your server.",
              ],
            },
          ],
        },
        {
          heading: "Still stuck?",
          blocks: [
            {
              kind: "text",
              body: [
                "Open a chat with support from inside the panel and tell us the store name, the cart or order number, and roughly when it happened. That is enough for us to follow one specific cart from your store's request to the WhatsApp delivery receipt.",
              ],
            },
          ],
        },
      ],
    },
  ],
};
