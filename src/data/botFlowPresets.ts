/**
 * Ready-made starting points for Build with AI in the automation builder.
 *
 * The AI brief asks for eight things before it will generate anything, four of
 * them required, and a client who has never built a flow does not know what to
 * type into "Action / Workflow". That blank box is where most people stop.
 *
 * A preset fills the brief in with a worked example of a flow businesses
 * actually ask for. The client picks the closest one, changes the business name,
 * and presses Generate — or edits every field first, or ignores presets entirely
 * and fills the form in by hand as before. Nothing is skipped or hidden; this
 * only removes the blank page.
 *
 * These are prompts, not flows. The model still builds the graph, and the result
 * opens in the builder for the client to check, edit and save like any flow they
 * drew themselves.
 */
export interface BotFlowPreset {
  id: string;
  /** What the client recognises it by. */
  label: string;
  /** One line on what the flow does, shown under the label. */
  summary: string;
  /** Lucide icon name, resolved by the modal. */
  icon: "cart" | "message" | "calendar" | "truck" | "star" | "users" | "help" | "tag";
  brief: {
    industry: string;
    purpose: string;
    action: string;
    occasion?: string;
    tone?: string;
    additionalDetails?: string;
  };
}

export const BOT_FLOW_PRESETS: BotFlowPreset[] = [
  {
    id: "lead_qualify",
    label: "Qualify a new enquiry",
    summary: "Ask what they need, how soon, and their budget, then hand the hot ones to an agent.",
    icon: "users",
    brief: {
      industry: "General",
      purpose: "Qualify a new enquiry and pass the serious ones to a human",
      action:
        "Greet them, ask what they are looking for with buttons for the main options, then ask how soon they need it (this week / this month / just looking) and roughly what budget. Tag them by what they picked. If they said this week, assign the chat to an agent and tell them someone will reply shortly. If they are just looking, send the catalogue link and end politely.",
      tone: "Friendly",
    },
  },
  {
    id: "order_status",
    label: "Answer 'where is my order?'",
    summary: "Takes the order number, looks it up, and tells them what to expect.",
    icon: "truck",
    brief: {
      industry: "E-commerce",
      purpose: "Let customers check their own order status without an agent",
      action:
        "Ask for the order number. Confirm it back to them, then tell them the status and the expected delivery. If they say they do not have the number, ask for the phone number used at checkout instead. If anything is unclear, offer a button to talk to a person and assign the chat to an agent.",
      tone: "Professional",
    },
  },
  {
    id: "appointment",
    label: "Book an appointment",
    summary: "Offers slots, takes the details, confirms the booking.",
    icon: "calendar",
    brief: {
      industry: "Services",
      purpose: "Take an appointment booking end to end on WhatsApp",
      action:
        "Ask what the appointment is for with buttons, then offer the next available days as buttons and the times within the chosen day. Collect their name. Confirm the date, time and service back to them in one message, and tell them they can reply RESCHEDULE to change it.",
      tone: "Professional",
    },
  },
  {
    id: "faq",
    label: "Answer the common questions",
    summary: "A menu of your top questions, each with a proper answer.",
    icon: "help",
    brief: {
      industry: "General",
      purpose: "Answer the questions customers ask every day without an agent",
      action:
        "Show a menu of the most asked questions as buttons: opening hours, where we are, prices, delivery time, and talk to a person. Answer each one, then ask if that helped. If they say no, or pick talk to a person, assign the chat to an agent.",
      tone: "Friendly",
    },
  },
  {
    id: "cart_recovery",
    label: "Follow up an unfinished order",
    summary: "Nudges someone who left items behind, with a reason to come back.",
    icon: "cart",
    brief: {
      industry: "E-commerce",
      purpose: "Recover a cart the customer did not finish",
      action:
        "Remind them what they left behind in a short friendly message with a button back to the cart. Wait a day. If they still have not ordered, send one more message, this time with a small discount code, and say when it expires. Do not message them a third time.",
      tone: "Friendly",
      additionalDetails:
        "Only two messages in total. Stop immediately if they reply or place the order.",
    },
  },
  {
    id: "feedback",
    label: "Ask for feedback or a review",
    summary: "Asks how it went, thanks the happy ones, catches the unhappy ones.",
    icon: "star",
    brief: {
      industry: "General",
      purpose: "Collect feedback after a purchase or a visit",
      action:
        "Ask how their experience was, with buttons for good, okay and poor. If good, thank them and ask them to leave a review with a link button. If okay or poor, apologise, ask what went wrong in their own words, tag the chat as needs attention and assign it to an agent.",
      tone: "Empathetic",
    },
  },
  {
    id: "welcome_menu",
    label: "Welcome new contacts",
    summary: "The first reply anyone gets, with a menu of where to go next.",
    icon: "message",
    brief: {
      industry: "General",
      purpose: "Greet a first-time contact and send them to the right place",
      action:
        "Introduce the business in one short message, then offer buttons for see products, check an order, book an appointment and talk to a person. Send each one down its own path, and assign the chat to an agent if they pick talk to a person.",
      tone: "Friendly",
    },
  },
  {
    id: "offer_broadcast",
    label: "Run an offer conversation",
    summary: "Announces an offer and handles the replies it gets.",
    icon: "tag",
    brief: {
      industry: "Retail",
      purpose: "Announce an offer and deal with the questions it brings in",
      action:
        "Announce the offer with what it is, how much off, and when it ends, with buttons for shop now and tell me more. On tell me more, explain the terms plainly. On shop now, send the link and tag them as interested. If they ask anything the flow does not cover, assign the chat to an agent.",
      occasion: "Festive sale",
      tone: "Urgent",
    },
  },
];

export default BOT_FLOW_PRESETS;
