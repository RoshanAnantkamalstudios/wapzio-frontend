import {
  BarChart3,
  BookOpen,
  Calendar,
  Clock,
  Gift,
  ImageIcon,
  Link2,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Ticket,
  Users,
} from "lucide-react";

export const featuresCapabilities = [
  {
    title: "AI Knowledge Training",
    description:
      "Train your voice agent with system instructions and custom prompts to answer client inquiries contextually.",
    example:
      "Example: Restaurant agent answering menu availability and reservations.",
  },
  {
    title: "Voice & Speech Engines",
    description:
      "Integrate ElevenLabs and OpenAI voices to convert client speech to text and read back natural vocal replies.",
    example:
      "Example: Converting incoming calls to text and speaking responses back.",
  },
  {
    title: "API Function Triggers",
    description:
      "Trigger REST APIs when keywords are spoken, collecting required parameter inputs automatically.",
    example:
      "Example: Triggering order status check when customer says 'status'.",
  },
  {
    title: "Welcome & Hangup Config",
    description:
      "Configure greetings when calls answer, and set keyword triggers to play farewells and disconnect calls.",
    example: "Example: Auto disconnect when client says 'goodbye' or 'exit'.",
  },
  {
    title: "Recordings & Transcripts",
    description:
      "Store conversation transcripts and audio recording buffers dynamically for both user and agent.",
    example:
      "Example: Exporting support conversation records for staff review.",
  },
];

export const faqItems = [
  {
    question: "Which AI Models are supported for AI Voice Calling?",
    answer:
      "The call agent uses Gemini, OpenAI GPT-4o Realtime, and ElevenLabs neural speech engines configured securely via your API credentials inside the backend settings.",
  },
  {
    question: "How do speech-triggered functions work?",
    answer:
      "You can map triggers to active keyword sets. When client speech matches a keyword, the bot calls the defined API endpoint, passes parameters, and speaks the response context naturally.",
  },
  {
    question: "Are call recordings and transcripts stored?",
    answer:
      "Yes. All conversations are recorded with audio playback, and full speaker-diarized speech-to-text transcripts with sentiment analysis are saved inside your call logs dashboard.",
  },
  {
    question: "Can the voice agent transfer calls to a live human rep?",
    answer:
      "Yes! When a caller requests a representative or encounters a complex inquiry, the AI performs a warm transfer to your phone line or SIP endpoint along with a live context briefing.",
  },
  {
    question: "Can the AI trigger a WhatsApp message or payment link after the call?",
    answer:
      "Yes! The voice agent can automatically trigger WhatsApp follow-ups with booking confirmations, PDF receipts, or payment links immediately as the call ends.",
  },
];

export const bgColors = [
  "bg-rose-50 border-rose-100/60 text-rose-600",
  "bg-purple-50 border-purple-100/60 text-purple-600",
  "bg-blue-50 border-blue-100/60 text-blue-600",
  "bg-light-primary border-[var(--primary-opacity-20)]/60 text-primary",
];

export const bookingSteps = [
  {
    title: "Browse & Select",
    description:
      "Clients browse availability dates and pick specialist slots natively inside WhatsApp — no website redirects needed.",
    image: null,
  },
  {
    title: "Deposit & Lock",
    description:
      "Reduce no-shows by collecting secure booking deposit fees directly inside the chat with one-tap payment.",
    image: null,
  },
  {
    title: "Calendar Sync",
    description:
      "Reserved slots write immediately to Google/Outlook calendar to block conflicts in real time.",
    image: null,
  },
];

export const usecaseExamples = [
  {
    title: "Medical Clinics",
    description:
      "Patients select doctors, choose open times, and answer simple pre-consultation health questions (e.g. allergies) straight from WhatsApp chat bubbles.",
  },
  {
    title: "Spas & Salons",
    description:
      "Beauty salons and spas let customers choose specific therapist operators, book massage slots, and secure bookings via reservation links.",
  },
  {
    title: "Sales Demos",
    description:
      "B2B consultancies sync corporate Google calendars. When prospects interact with the WhatsApp Flow, they book Zoom video meet calls.",
  },
  {
    title: "Coaching & Consulting",
    description:
      "Lawyers, coaches, and advisory consultants collect diagnostic details, reserve slots, and handle initial deposit fees securely in-chat.",
  },
];

export const architectureSteps = [
  {
    title: "Native WhatsApp Flows",
    description:
      "Build multi-step scheduling forms that display calendar lists natively inside WhatsApp without loading web browser links.",
  },
  {
    title: "Calendar Integrations",
    description:
      "Establish bi-directional updates with Google Calendar, Outlook, and major CRM sheets to block booked slot items instantly.",
  },
  {
    title: "No-Show Reminders",
    description:
      "Dispatch automated follow-up warnings (24 hours or 2 hours prior) via WhatsApp, helping businesses cut down missed bookings.",
  },
  {
    title: "Timezone Sync Adaptation",
    description:
      "Automatically shifts slot timings based on the client's local phone coordinates, preventing scheduling errors across countries.",
  },
];

export const bookingFaqItems = [
  {
    question: "How does the calendar sync prevent overlap?",
    answer:
      "Operates with real-time API integrations. Whenever a customer opens the WhatsApp Flow scheduler form, it queries your Google/Outlook calendar to block out slots that contain existing events.",
  },
  {
    question: "Can customers reschedule or cancel their slots?",
    answer:
      "Absolutely. The confirmation cards dispatched to WhatsApp contain reschedule and cancel CTA buttons. Clicking them releases the blocked calendar slot and allows picking a new timing.",
  },
  {
    question: "Does it support multiple timezones?",
    answer:
      "Yes. Timezones are managed dynamically. When a client triggers the scheduling form, the system automatically detects their phone's local timezone settings and displays calendar slot schedules adjusted accordingly.",
  },
  {
    question: "Can we collect advance booking deposits in chat?",
    answer:
      "Yes! You can mandate an advance deposit via Stripe, Razorpay, or PayPal directly in WhatsApp before the calendar slot is locked.",
  },
  {
    question: "How do automated WhatsApp appointment reminders work?",
    answer:
      "Wapzio sends automated WhatsApp reminders (e.g. 24 hours and 2 hours before the visit) with interactive confirmation and directions buttons to drastically reduce no-shows.",
  },
];

export const catalogNodesFallback = [
  {
    name: "Automation Entry",
    category: "START",
    description:
      "Launches the bot sequence whenever keyword matches, campaigns trigger, or dynamic variables match.",
    icon: "Play",
  },
  {
    name: "Send Message",
    category: "MESSAGING",
    description:
      "Sends a rich text format layout bubble with personalized custom attributes directly to customers.",
    icon: "MessageSquare",
  },
  {
    name: "Quick Reply",
    category: "MESSAGING",
    description:
      "Configures clickable buttons (up to 3) allowing clients to choose options instantly without typing.",
    icon: "CheckCircle2",
  },
  {
    name: "Form Flow",
    category: "MESSAGING",
    description:
      "Triggers sequential nested message collections to capture customer details like a visual form.",
    icon: "FileText",
  },
  {
    name: "Send Template",
    category: "MESSAGING",
    description:
      "Sends pre-approved Meta message templates with headers, footers, and custom variable parameters.",
    icon: "Grid",
  },
  {
    name: "Call to Action",
    category: "MESSAGING",
    description:
      "Sends interactive layout buttons linked to phone dialing or external web URLs (e.g. pay links).",
    icon: "Sparkles",
  },
  {
    name: "Selection List",
    category: "INTERACTIONS",
    description:
      "Presents a structured menu list containing sections and row items (up to 10) for organized options selection.",
    icon: "Layers",
  },
  {
    name: "Attach Media",
    category: "INTERACTIONS",
    description:
      "Appends rich media files like PDFs, images, invoices, or audio tracks to the chat feed.",
    icon: "Share2",
  },
  {
    name: "Send Location",
    category: "INTERACTIONS",
    description:
      "Sends map coordinates (latitude/longitude) of offices or pickup points directly to the user.",
    icon: "MapPin",
  },
  {
    name: "Assign Chatbot",
    category: "INTERACTIONS",
    description:
      "Switches active chat handler responsibilities to a separate flow or sub-routine chatbot sequence.",
    icon: "Briefcase",
  },
  {
    name: "Wait Timer",
    category: "UTILITIES",
    description:
      "Delays flow progression by custom times (seconds, minutes, hours) to humanize bot pacing.",
    icon: "Timer",
  },
  {
    name: "Wait for Reply",
    category: "UTILITIES",
    description:
      "Halts the flow process until the customer replies. Captures their entry for evaluation.",
    icon: "Timer",
  },
  {
    name: "Logic Control",
    category: "LOGIC",
    description:
      "Evaluates standard rules (business hours checks, country code filters, prior selections) to route users.",
    icon: "GitBranch",
  },
  {
    name: "External API",
    category: "INTEGRATIONS",
    description:
      "Performs HTTP request routines (GET, POST, PUT) to fetch or update records in dynamic databases.",
    icon: "Database",
  },
  {
    name: "Webhook",
    category: "INTEGRATIONS",
    description:
      "Dispatches trigger events containing user attributes to other platforms (Shopify, CRM) instantly.",
    icon: "Share2",
  },
  {
    name: "Save Response",
    category: "INTEGRATIONS",
    description:
      "Persists the values of user responses directly into custom fields in your database layout.",
    icon: "Database",
  },
  {
    name: "Google Sheets",
    category: "INTEGRATIONS",
    description:
      "Appends rows or searches values in your integrated Google Spreadsheets spreadsheet in real-time.",
    icon: "FileText",
  },
  {
    name: "Calendar Event",
    category: "INTEGRATIONS",
    description:
      "Connects with scheduling software to create meetings or save appointment events on the calendar.",
    icon: "Calendar",
  },
  {
    name: "Assign Tag",
    category: "CRM",
    description:
      "Appends a categorizing label (e.g. VIP, Refund Needed) to the contact profile timeline.",
    icon: "Tag",
  },
  {
    name: "Add to Segment",
    category: "CRM",
    description:
      "Adds the contact to a segment folder for bulk broadcasting and campaign target filtering.",
    icon: "UserPlus",
  },
  {
    name: "Update Contact",
    category: "CRM",
    description:
      "Modifies variables on contact models like name, preferred language, or alternate coordinates.",
    icon: "UserCheck",
  },
];

export const useCasesFallback = [
  {
    title: "Lead Qualification & Booking",
    sub_title: "01. LEAD GGENERATION",
    side_image: "",
    steps: [
      {
        title: "Automation Entry (Start)",
        description:
          'Triggers flow when user clicks Facebook Ad button payload or sends "Book".',
      },
      {
        title: "Form Flow (Messaging)",
        description:
          "Asks qualification details: company size, name, and email sequentially.",
      },
      {
        title: "External API / Webhook (Integration)",
        description:
          "Calls API webhook to check calendar availability slots dynamically.",
      },
      {
        title: "Calendar Event (Integration)",
        description:
          "Books meeting automatically, posts calendar event, and replies confirmation text.",
      },
    ],
  },
  {
    title: "Order Status Track Lookup",
    sub_title: "02. CUSTOMER UTILITIES",
    side_image: "",
    steps: [
      {
        title: "Automation Entry (Start)",
        description:
          'Matches incoming keywords containing "Track", "Order", or "Delivery status".',
      },
      {
        title: "Wait for Reply (Utilities)",
        description:
          'Asks client: "Please enter order ID". Pauses flow execution until they reply.',
      },
      {
        title: "Google Sheets (Integration)",
        description:
          "Searches Spreadsheet order rows automatically to find the match ID status.",
      },
      {
        title: "Send Message (Messaging)",
        description:
          'Pulls status variable value and triggers WhatsApp message: "Your order is Shipped".',
      },
    ],
  },
  {
    title: "Support Triage & Escalation",
    sub_title: "03. SUPPORT SERVICE",
    side_image: "",
    steps: [
      {
        title: "Automation Entry (Start)",
        description:
          "Launches when a contact sends general help queries or matches nothing else.",
      },
      {
        title: "Logic Control (Logic)",
        description:
          "Checks rules: Is the current server time between 9:00 AM and 6:00 PM?",
      },
      {
        title: "Selection List (Interactions)",
        description:
          "Displays interactive menu categories (Sales, Technical, Billing, FAQs).",
      },
      {
        title: "Assign Chatbot (Interactions)",
        description:
          "If customer clicks Technical, switches thread to human Support Shared Inbox.",
      },
    ],
  },
];

export const automationFaqItems = [
  {
    question: "Do I need coding skills to build a WhatsApp chatbot?",
    answer:
      "Absolutely not. Our Visual Editor is designed specifically for business users. You drag node blocks, link them using cursor lines, and configure triggers or responses in plain text.",
  },
  {
    question: "How do API integrations or webhooks work?",
    answer:
      "The Webhook block triggers dynamic API calls mid-conversation. For example, when a user enters an order ID, the chatbot can make a GET request to your Shopify backend, pull the status, and reply to the user automatically.",
  },
  {
    question: "What happens when a customer needs human assistance?",
    answer:
      "Our chatbot handover block routes the customer context to the Shared Team Inbox immediately. The automation stops running on that active thread, letting agents converse natively.",
  },
  {
    question: "Can I set up multi-step drip campaigns on WhatsApp?",
    answer:
      "Yes! You can configure sequence delays (hours or days) between messages to deliver onboarding courses, follow-ups, or seasonal promotions automatically.",
  },
  {
    question: "What types of interactive elements can I add to flows?",
    answer:
      "You can add Quick Reply buttons, 10-item List menus, Call-To-Action buttons, media files (PDF/images), WhatsApp native Forms, and catalog product collections.",
  },
];

export const FEATURE_ICONS = [
  <ShieldCheck key="0" size={20} className="text-blue-600" />,
  <Users key="1" size={20} className="text-primary" />,
  <Calendar key="2" size={20} className="text-purple-600" />,
  <Link2 key="3" size={20} className="text-amber-600" />,
  <BarChart3 key="4" size={20} className="text-rose-600" />,
  <Clock key="5" size={20} className="text-teal-600" />,
];

export const FEATURE_ICON_STYLES = [
  "bg-blue-50 border-blue-100",
  "bg-light-primary border-[var(--primary-opacity-20)]",
  "bg-purple-50 border-purple-100",
  "bg-amber-50 border-amber-100",
  "bg-rose-50 border-rose-100",
  "bg-teal-50 border-teal-100",
];

export const ICON_MAP: Record<string, React.ReactNode> = {
  Tag: <Tag size={18} />,
  Gift: <Gift size={18} />,
  Ticket: <Ticket size={18} />,
  BookOpen: <BookOpen size={18} />,
  Phone: <Phone size={18} />,
  ShoppingBag: <ShoppingBag size={18} />,
  Image: <ImageIcon size={18} />,
  ShieldCheck: <ShieldCheck size={18} />,
  Users: <Users size={18} />,
  Calendar: <Calendar size={18} />,
  Link2: <Link2 size={18} />,
};

export const campaignSettingsFeatures = [
  {
    title: "Meta Approved Templates",
    description:
      "Build media-rich text or document templates. Submits variables instantly to Meta API for validation.",
  },
  {
    title: "Smart Segment Targeting",
    description:
      "Filter bulk recipients accurately by CRM contact tags, custom language properties, or subscription directories.",
  },
  {
    title: "Scheduled Delivery",
    description:
      "Launch broadcasts immediately or plan future timing schedules to trigger alerts during optimal opening hours.",
  },
  {
    title: "Dynamic Link Tracking",
    description:
      "Inserts link tracking identifiers in CTA button templates to automatically trace CTR and client conversions.",
  },
];

export const templateType = [
  {
    title: "Standard",
    description:
      "Regular marketing message with text body and optional CTA button.",
    icon: "Tag",
    image: "",
  },
  {
    title: "Limited Time Offer",
    description:
      "With expiration countdown timer to drive urgency-based conversions.",
    icon: "Gift",
    image: "",
  },
  {
    title: "Coupon Code",
    description:
      "Include a copy-able promo code block for discounts and reward redemption.",
    icon: "Ticket",
    image: "",
  },
  {
    title: "Catalog",
    description:
      "Link your product catalog so recipients can browse directly on WhatsApp.",
    icon: "BookOpen",
    image: "",
  },
  {
    title: "Call Permission",
    description:
      "Request phone call opt-in with accept and decline quick-reply buttons.",
    icon: "Phone",
    image: "",
  },
  {
    title: "Carousel Product",
    description:
      "Horizontal scrollable product cards with prices and View Product CTAs.",
    icon: "ShoppingBag",
    image: "",
  },
  {
    title: "Carousel Media",
    description:
      "Horizontal image/video cards with action buttons for rich media campaigns.",
    icon: "Image",
    image: "",
  },
];

export const broadcastFaqItems = [
  {
    question: "What is WhatsApp broadcast messaging?",
    answer:
      "WhatsApp broadcast messaging is a communication capability that allows businesses to deliver targeted messages to multiple opt-in contacts simultaneously as individual, private conversations through the official WhatsApp Business API.",
  },
  {
    question: "Do WhatsApp broadcasts use message templates?",
    answer:
      "Yes. Outbound business-initiated broadcasts on WhatsApp must use pre-approved Meta message templates across marketing, utility, or authentication categories to ensure quality and compliance.",
  },
  {
    question: "Can I personalize parameters for each individual recipient?",
    answer:
      "Absolutely. Using dynamic template variables, you can inject custom recipient attributes (such as first name, order number, custom links, or coupon codes) for each member of your broadcast list.",
  },
  {
    question: "Can broadcast campaigns be scheduled in advance?",
    answer:
      "Yes. You can schedule campaigns for specific dates, times, and recipient timezones, or trigger them immediately based on audience readiness.",
  },
  {
    question: "Can broadcast contacts be segmented?",
    answer:
      "Yes. Contacts can be filtered and segmented by custom tags, contact attributes, past interaction history, and opt-in consent categories before launching a campaign.",
  },
  {
    question: "How does Wapzio handle opt-out contacts?",
    answer:
      "When a contact requests to unsubscribe or sends an opt-out keyword, their number is automatically added to a suppression list to prevent future promotional broadcasts.",
  },
  {
    question: "What is the difference between Utility and Marketing templates?",
    answer:
      "Marketing templates include promotional offers, product drops, and newsletters. Utility templates deliver essential transactional updates like order confirmations, billing reminders, and account alerts.",
  },
  {
    question: "How fast are bulk broadcast campaigns delivered?",
    answer:
      "Broadcasts are sent via high-throughput Cloud API clusters capable of delivering thousands of messages per minute with real-time delivery and read status metrics.",
  },
];

export const featureIcons = [
  "RefreshCw",
  "ShoppingCart",
  "CreditCard",
  "Package",
];

export const cataloguesCapabilitiesFeatures = [
  {
    title: "Meta Catalog Sync",
    description:
      "Instantly sync existing products from Meta Business Manager or upload spreadsheet directories directly.",
  },
  {
    title: "Dynamic Carts",
    description:
      "Allow clients to pick multiple items, increment quantities, and submit complete orders without leaving the chat viewport.",
  },
  {
    title: "Auto-Invoicing",
    description:
      "Connect Stripe, Razorpay, or PayPal to automatically dispatch secure checkout links once items are compiled in the cart.",
  },
  {
    title: "Inventory Alerts",
    description:
      "Trigger automated out-of-stock messages or auto-hide catalog products whose database counts drop to zero.",
  },
];

export const cataloguesFaqItems = [
  {
    question: "Is a Meta Business Manager catalog required?",
    answer:
      "Yes, to use official WhatsApp product collections, you sync your products to Meta Catalog Manager. The app simplifies this by giving you a direct API linkage to upload items from your local spreadsheet inventory in seconds.",
  },
  {
    question: "How do customers pay once they submit their orders?",
    answer:
      "Once the order checkout is compiled in chat, the bot triggers an automated Stripe, Razorpay, or PayPal payment transaction link. Once the customer completes the payment, the bot instantly dispatches a confirmation message and updates the order status.",
  },
  {
    question: "Can I trigger chatbot automations when a customer buys?",
    answer:
      "Absolutely. When a customer adds items or checkout, it fires webhook signals that can trigger specific automation builders (like assigning tags, enrolling the contact in automated email flows, or routing them to human inbox specialists).",
  },
  {
    question: "Can customers browse multiple product categories in chat?",
    answer:
      "Yes! You can organize your inventory into distinct product sets and collections, allowing customers to filter items by department, size, or price range.",
  },
  {
    question: "Does it sync stock counts automatically with Shopify or WooCommerce?",
    answer:
      "Yes, inventory levels sync in real-time. If an item sells out on your store, it is automatically marked out-of-stock or hidden on WhatsApp.",
  },
];

export const stepGradients = [
  {
    from: "from-indigo-500",
    to: "to-indigo-600",
    shadow: "shadow-indigo-500/25",
  },
  {
    from: "from-violet-500",
    to: "to-violet-600",
    shadow: "shadow-violet-500/25",
  },
  {
    from: "from-fuchsia-500",
    to: "to-fuchsia-600",
    shadow: "shadow-fuchsia-500/25",
  },
  { from: "from-sky-500", to: "to-sky-600", shadow: "shadow-sky-500/25" },
];

export const ctwaStructure = [
  {
    title: "Campaigns",
    description:
      "Define objective, budget & schedule. Choose from engagement, traffic, awareness, or leads goals.",
  },
  {
    title: "Ad Sets",
    description:
      "Target by location, age, gender & platform. Set bids, scheduling, and delivery optimization.",
  },
  {
    title: "Ads",
    description:
      "Create the creative — image, video, or carousel — with WhatsApp CTA button and welcome experience.",
  },
];

export const ctwaFeatures = [
  {
    title: "Asset Synchronization",
    description: "Connect Facebook Pages and Instagram accounts in one click.",
    icon: "Layers",
    image: "",
  },
  {
    title: "3-Step Campaign Wizard",
    description:
      "Guided wizard: campaign details, targeting, creative with WhatsApp CTA.",
    icon: "Compass",
    image: "",
  },
  {
    title: "Location & Demographic Targeting",
    description: "Target by country, age, gender, and platform with precision.",
    icon: "Users",
    image: "",
  },
  {
    title: "Multiple Creative Formats",
    description:
      "Image, video, or carousel ads each with a WhatsApp CTA button.",
    icon: "Palette",
    image: "",
  },
  {
    title: "WhatsApp Welcome Experience",
    description:
      "Configure greeting messages and ice breaker suggestions for every ad click.",
    icon: "MessageCircle",
    image: "",
  },
  {
    title: "Real-Time Performance Analytics",
    description:
      "Monitor impressions, clicks, CTR, conversions, and platform breakdown.",
    icon: "LineChart",
    image: "",
  },
];

export const ctwaStepLaunch = [
  {
    title: "Campaign Setup",
    description:
      "Choose objective, name, daily budget, ad category, and optimization goal.",
  },
  {
    title: "Targeting Configuration",
    description:
      "Set gender, age range, platforms, ad set budget, schedule, and billing event.",
  },
  {
    title: "Creative & Welcome",
    description:
      "Upload creative, add WhatsApp CTA button, configure Welcome Experience.",
  },
];

export const ctwaFaq = [
  {
    question: "What are Click-to-WhatsApp Ads?",
    answer:
      "Click-to-WhatsApp Ads are Facebook and Instagram advertisements with a call-to-action button that launches a WhatsApp chat conversation directly with your business instead of sending users to an external website.",
  },
  {
    question: "How do Click-to-WhatsApp Ads work?",
    answer:
      "When a user taps your ad on Facebook or Instagram, WhatsApp opens automatically on their device with a pre-configured greeting message, allowing your business to initiate immediate conversation and lead capture.",
  },
  {
    question: "Can Click-to-WhatsApp Ads start an automated WhatsApp conversation?",
    answer:
      "Yes! You can configure instant automated greetings, interactive question flows, or connect an AI agent to engage the customer the moment they send their first message.",
  },
  {
    question: "Can leads from Click-to-WhatsApp Ads be captured automatically?",
    answer:
      "Yes. The user's phone number is captured upon sending their first message, and interactive questions or native WhatsApp Forms can collect name, email, and specific purchase requirements.",
  },
  {
    question: "Do I need a Facebook Business Manager to create Click-to-WhatsApp ads?",
    answer:
      "Yes. Wapzio connects to your Meta Business Manager to synchronize your ad accounts, Facebook Pages, Instagram professional profiles, and official WhatsApp Business accounts.",
  },
  {
    question: "How does Wapzio track ad conversions and attribution?",
    answer:
      "Wapzio associates incoming conversations with the originating ad campaign, ad set, and creative parameters so you can track lead quality, conversion milestones, and sales attribution.",
  },
];

export const inboxCard = [
  {
    icon: "Inbox",
    title: "Unified Inbox Dashboard",
    description:
      "Consolidate customer message streams from WhatsApp API, Instagram DMs, and Facebook Messenger into one view.",
  },
  {
    icon: "Users",
    title: "Smart Agent Routing",
    description:
      "Assign conversations manually or setup automated routing parameters to balance workflow queues instantly.",
  },
  {
    icon: "Brain",
    title: "AI Suggested Replies",
    description:
      "Generate context-appropriate answers dynamically in the text area based on user ticket histories.",
  },
  {
    icon: "Sparkles",
    title: "Transform Message Tones",
    description:
      "Improve message copy drafts. Rephrase drafts instantly to sound highly professional, friendly, or compact.",
  },
  {
    icon: "MessageSquare",
    title: "Private Internal Notes",
    description:
      "Discuss issues directly on the client timeline. Leave private mentions completely hidden from customers.",
  },
  {
    icon: "ShieldAlert",
    title: "Customer Number Masking",
    description:
      "Secure business data. Mask client telephone numbers from agents to protect databases and reduce leakage.",
  },
];

export const inboxTeam = [
  {
    icon: "Layers",
    title: "Prevent Collision & Duplicate Replies",
    description:
      "See who is viewing or replying to a chat in real-time to avoid sending overlapping answers.",
  },
  {
    icon: "Tag",
    title: "Assign Shared Tags & Filters",
    description:
      'Classify contacts using global tags like "Refund" or "VIP Inquirer" so any agent can search and filters queues.',
  },
];

export const inboxCounter = [
  {
    counts: "75%",
    title: "Quicker Response Times",
    description:
      "AI drafting tools and canned templates help agents resolve customer queries in seconds.",
  },
  {
    counts: "10x",
    title: "Productivity Boost",
    description:
      "Multiple support agents work simultaneously under a single profile number.",
  },
  {
    counts: "0",
    title: "Missed Messages",
    description:
      "Shared visibility prevents messages from slipping through shifts unhandled.",
  },
];

export const stepsFallback = [
    {
      title: "Design with drag & drop",
      description: "Use the visual builder to add text inputs, email, phone, dropdowns, checkboxes, and date pickers. Configure field labels, placeholders, and toggle required validation on any field.",
      image: ""
    },
    {
      title: "Publish to Meta Flows",
      description: "Once designed, publish your form to Meta's native interactive form system. Define submission settings — custom success messages and button text — to guide users after they submit.",
      image: ""
    },
    {
      title: "Share & automate delivery",
      description: "Package your form into a Response Resource with a custom CTA button. Deploy it manually in chats or automate delivery via Keyword Triggers — when users type matching words, the form is sent automatically.",
      image: ""
    }
  ];

  export const capabilitiesFallback = [
    { icon: "Layout", title: "Drag & Drop Builder", description: "Design forms visually — add, reorder, and configure fields in seconds. No coding required." },
    { icon: "Grid3X3", title: "Rich Field Types", description: "Text, Text Area, Number, Email, Phone, Dropdown, Single Choice, Checkbox, and Date Picker fields." },
    { icon: "Fingerprint", title: "Meta Flows Powered", description: "Forms run on Meta's native interactive data collection system directly inside WhatsApp." },
    { icon: "Keyboard", title: "Keyword Auto-Trigger", description: "Link forms to trigger keywords. When users type matching words, the form is sent automatically." },
    { icon: "Settings", title: "Submission Settings", description: "Configure success messages, button text, and post-submission behavior for each form." },
    { icon: "Share2", title: "Response Resources", description: "Package forms into shareable message flows with custom CTA button text for manual or automated delivery." }
  ];

  export  const componentsFallback = [
    { icon: "AlignLeft", label: "Text & Text Area", desc: "Single & multi-line inputs" },
    { icon: "Mail", label: "Email", desc: "Validated email field" },
    { icon: "Phone", label: "Phone", desc: "Validated number input" },
    { icon: "List", label: "Dropdown", desc: "Multi-option select" },
    { icon: "CheckSquare", label: "Checkbox", desc: "Multiple selection" },
    { icon: "MessageSquare", label: "Single Choice", desc: "Radio button group" },
    { icon: "Calendar", label: "Date Picker", desc: "Native date selector" },
    { icon: "FileText", label: "Number", desc: "Numeric input field" }
  ];

  export const faqsFallback = [
    { question: "How do WhatsApp Forms differ from regular web forms?", answer: "Unlike traditional web forms that redirect users to external pages, WhatsApp Forms render directly inside the chat conversation. This eliminates friction, reduces drop-offs, and achieves significantly higher completion rates — users never leave the familiar WhatsApp interface." },
    { question: "Can I trigger forms automatically based on user messages?", answer: "Absolutely. Using Keyword Triggers, you can configure specific keywords (e.g. \"Apply\", \"Register\", \"Book\") to automatically deliver your form. When a user sends a matching keyword, the system responds instantly with the interactive form — no manual intervention needed." },
    { question: "What field types are available in the form builder?", answer: "The visual builder supports Text Input, Text Area, Number, Email, Phone, Dropdown, Single Choice (radio), Checkbox, and Date Picker. Each field can be configured with a display label, placeholder text, and required validation toggle." },
    { question: "Where are form submission responses saved?", answer: "Form responses are saved directly inside your contact profiles, exportable to CSV/Excel, and can be synced in real-time to Google Sheets, CRMs, or external endpoints via webhooks." },
    { question: "Can I trigger automated follow-up messages upon form completion?", answer: "Yes! You can configure instant automated confirmation messages, dynamic PDF downloads, discount codes, or appointment invites triggered immediately after form submission." }
  ];

  // The shipped brand icon. Was sidebarLogo.png — a wide wordmark, which a browser
  // squashes into a 16px square and renders as an unreadable smear.
  export const DEFAULT_FAVICON = "/favicon.ico";