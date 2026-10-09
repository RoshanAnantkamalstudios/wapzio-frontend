export interface IndustryData {
  slug: string;
  title: string;
  headlineHighlight: string;
  subtitle: string;
  badge: string;
  iconName: string;
  tag: string;
  botName: string;
  botAvatar: string;
  heroImage?: string;
  stats: Array<{ value: string; label: string; desc: string }>;
  features: Array<{
    title: string;
    description: string;
    highlights: string[];
    iconName: string;
  }>;
  workflowSteps: Array<{
    step: string;
    title: string;
    desc: string;
  }>;
  chatPreview: {
    triggerKeyword: string;
    incoming: string;
    botGreeting: string;
    quickButtons: string[];
    userSelection: string;
    botDetailsPrompt: string;
    userDetails: string;
    cardTitle: string;
    cardDetails: string;
    cardAction: string;
    confirmation: string;
  };
  testimonial: {
    quote: string;
    author: string;
    role: string;
    stat: string;
  };
  faqs: Array<{ q: string; a: string }>;
}

export const INDUSTRIES_DATA: Record<string, IndustryData> = {
  "bakers-cake-shops": {
    "slug": "bakers-cake-shops",
    "title": "Bakers & Cake Shops",
    "headlineHighlight": "Cake Orders & Custom Design Briefs",
    "subtitle": "Stop losing cake orders to endless DM delays. Automate flavor menus, collect custom design photos, validate delivery dates & pin codes, and collect instant UPI payments — right inside WhatsApp chat.",
    "badge": "WhatsApp Commerce for Bakeries",
    "iconName": "Cake",
    "tag": "",
    "botName": "Sweet Crumbs Patisserie",
    "botAvatar": "🎂",
    "heroImage": "/assets/images/Sweet Crumbs WhatsApp Cake Ordering.png",
    "stats": [
      {
        "value": "3.8x",
        "label": "Higher Order Conversion",
        "desc": "Interactive WhatsApp menu & quick checkout"
      },
      {
        "value": "< 5s",
        "label": "Instant 24/7 Response",
        "desc": "Never miss a late-night cake enquiry"
      },
      {
        "value": "85%",
        "label": "Less Manual DM Workload",
        "desc": "Automated flavor, pricing & slot checks"
      },
      {
        "value": "100%",
        "label": "Automated Kitchen Slips",
        "desc": "Direct sync to kitchen staff & printers"
      }
    ],
    "features": [
      {
        "title": "Interactive WhatsApp Cake Menus",
        "description": "Showcase categorized cake flavors, sponge varieties, eggless/gluten-free filters, and size options directly inside WhatsApp chat.",
        "highlights": [
          "Photo catalogs with real-time stock sync",
          "Instant price breakdown by weight (0.5kg, 1kg, 2kg+)",
          "Pastries, savories & dessert combos"
        ],
        "iconName": "Cake"
      },
      {
        "title": "Custom Design & Photo Brief Collector",
        "description": "Allow clients to attach reference cake photos, select tier count, fillings, theme colors, and custom piped messages in a guided flow.",
        "highlights": [
          "Automatic image storage & order linking",
          "Custom tier cake quote calculator bot",
          "Piped text character validation"
        ],
        "iconName": "Sparkles"
      },
      {
        "title": "Smart Delivery Slot & Pin Code Checker",
        "description": "Prevent scheduling chaos. Validate delivery pin codes, calculate distance fees, and check kitchen booking capacity automatically.",
        "highlights": [
          "Daily kitchen capacity caps to avoid overload",
          "Date & time window reservation",
          "Pickup vs. doorstep delivery routing"
        ],
        "iconName": "Calendar"
      },
      {
        "title": "Instant UPI & Razorpay In-Chat Checkout",
        "description": "Generate automated payment links or dynamic UPI QR codes inside chat. Auto-confirm bookings the moment funds are received.",
        "highlights": [
          "0% platform fees on your transactions",
          "Support 50% advance deposit or 100% full pay",
          "Instant PDF invoice & order receipt to WhatsApp"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Automated Baking & Milestone Alerts",
        "description": "Keep buyers excited and informed with automated WhatsApp alerts: 'Baking in Progress ➔ Decorated & Boxed ➔ Out with Driver'.",
        "highlights": [
          "Dispatches driver contact & live tracking link",
          "90% reduction in 'Where is my cake?' phone calls",
          "Post-delivery review & photo rating collector"
        ],
        "iconName": "Truck"
      },
      {
        "title": "Birthday & Anniversary Re-Order Engine",
        "description": "Wapzio logs customer celebration dates automatically. Send an automated reminder 7 days before annual events with a loyalty discount.",
        "highlights": [
          "40%+ repeat customer retention boost",
          "Holiday festival broadcasts (Diwali, Xmas, Valentine's)",
          "VIP customer loyalty point reminders"
        ],
        "iconName": "RotateCcw"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Customer sends 'CAKE' or 'ORDER CAKE' from Instagram, Google Maps, or QR code."
      },
      {
        "step": "02",
        "title": "Instant Interactive Menu & Flavors",
        "desc": "Bot presents top flavors, weight options (0.5kg/1kg/2kg), and dietary preferences."
      },
      {
        "step": "03",
        "title": "Date, Delivery Slot & Cake Message",
        "desc": "Validates delivery pin code, reserves delivery time slot, and takes piping text."
      },
      {
        "step": "04",
        "title": "In-Chat Instant UPI Checkout",
        "desc": "Generates dynamic UPI / Razorpay payment link with instant auto-verification."
      },
      {
        "step": "05",
        "title": "Kitchen Sync & Live Milestone Tracking",
        "desc": "Prints order slip in kitchen and updates customer till safe doorstep delivery."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "ORDER CAKE",
      "incoming": "Hi! ORDER CAKE",
      "botGreeting": "Hello! 👋 Welcome to Sweet Crumbs Patisserie 🎂 What delicious treat would you like to order today?",
      "quickButtons": [
        "🍫 Belgian Dark Truffle",
        "🍓 Fresh Berry Gateau",
        "🎨 Custom Photo Cake"
      ],
      "userSelection": "🍫 Belgian Dark Truffle (1.5 kg, Eggless)",
      "botDetailsPrompt": "Great choice! 🍰 Please share: 1. Delivery Date & Time 2. Delivery Address 3. Message on Cake",
      "userDetails": "Sat 5:30 PM, #142 100ft Rd Indiranagar • Message: \"Happy 25th Birthday Rhea! 🎉\"",
      "cardTitle": "Order #BK-8842 Summary",
      "cardDetails": "Belgian Dark Truffle (Eggless • 1.5 kg) • Sat, 5:30 PM • Indiranagar • Free Delivery",
      "cardAction": "Pay ₹1,450 via UPI / Card",
      "confirmation": "✅ Order #BK-8842 Confirmed! Payment of ₹1,450 received via UPI. Kitchen notified & baking started 👨‍🍳"
    },
    "testimonial": {
      "quote": "Before Wapzio, our staff spent 4 hours every evening manually sending cake photos and checking payment screenshots. Now, 80% of our weekend cake orders are booked and paid automatically on WhatsApp!",
      "author": "Ananya Sharma",
      "role": "Head Pastry Chef & Founder, The Sugar Bloom Studio (Mumbai)",
      "stat": "📈 240% increase in weekly online orders"
    },
    "faqs": [
      {
            "q": "How does the customer trigger an automated cake order on WhatsApp?",
            "a": "Customers can click a WhatsApp link on your Instagram bio, scan a QR code in your store, or simply send a keyword like 'CAKE' or 'MENU'. Wapzio immediately greets them with your interactive menu and guides them step-by-step."
      },
      {
            "q": "Can customers upload custom reference photos for designer cakes?",
            "a": "Yes! Wapzio's photo collection flow prompts customers to upload design images, select fondant or cream finishes, specify tier count, and write their custom message."
      },
      {
            "q": "How do payments work? Is payment verification instant?",
            "a": "Wapzio integrates with UPI, Razorpay, PhonePe, and PayU. When customers pay, the transaction verifies within 2 seconds and automatically sends a branded digital receipt."
      },
      {
            "q": "Can we restrict delivery slots based on our kitchen capacity?",
            "a": "Absolutely. You can set max daily cake limits per slot. Once a time window is full, Wapzio prompts the customer to choose another open slot."
      },
      {
            "q": "Can multiple team members manage orders from different kitchen counters?",
            "a": "Yes! Wapzio includes a multi-agent Shared Team Inbox. Your order desk, head baker, and delivery dispatcher can all reply to customers from the same WhatsApp number simultaneously."
      },
      {
            "q": "Does Wapzio charge any commissions on our cake sales?",
            "a": "Zero commission. Unlike delivery aggregators that charge 25-30% on every order, Wapzio operates on a flat subscription with 0% transaction commission on your sales."
      }
]
  },
  "car-garages-mechanics": {
    "slug": "car-garages-mechanics",
    "title": "Car Garages & Mechanics",
    "headlineHighlight": "Service Bookings & Live Job Cards",
    "subtitle": "Turn WhatsApp into your automated 24/7 service advisor. Let vehicle owners book general servicing, approve repair estimates, get live photo inspection updates, and pay online.",
    "badge": "Automotive Workshop Automation",
    "iconName": "Wrench",
    "tag": "HIGH DEMAND",
    "botName": "Apex Auto Care",
    "botAvatar": "🚗",
    "heroImage": "/assets/images2/WhatsApp AutoCare Booking Flow.png",
    "stats": [
      {
        "value": "4.2x",
        "label": "Faster Estimate Approvals",
        "desc": "Photo & video job cards sent to WhatsApp"
      },
      {
        "value": "92%",
        "label": "On-Time Service Pickup",
        "desc": "Automated slot and driver assignment"
      },
      {
        "value": "< 10s",
        "label": "Booking Confirmation",
        "desc": "Zero hold time on phone calls"
      },
      {
        "value": "35%",
        "label": "Higher Repeat Service Rate",
        "desc": "Automatic 6-month service due alerts"
      }
    ],
    "features": [
      {
        "title": "Vehicle Service Booking & Slot Picker",
        "description": "Allow car owners to select Periodic Service, Brake Inspection, AC Gas Refill, or Detailing with instant vehicle make & model dropdowns.",
        "highlights": [
          "Make, model & fuel type selector",
          "Doorstep pickup vs. self-drop routing",
          "Real-time service bay availability"
        ],
        "iconName": "Calendar"
      },
      {
        "title": "Digital Job Cards with Photo & Video Proof",
        "description": "Send transparent digital repair estimates with photos of worn brake pads, suspension bushings, or oil leaks directly to customer WhatsApp.",
        "highlights": [
          "One-tap WhatsApp customer approval",
          "Itemized labor and spare parts breakdown",
          "Eliminates pricing disputes"
        ],
        "iconName": "ShieldCheck"
      },
      {
        "title": "Automated Service Due & Insurance Reminders",
        "description": "Automatically log odometer readings and service history. Send automated WhatsApp reminders 15 days before the next periodic service or PUC renewal.",
        "highlights": [
          "High-converting service retention campaigns",
          "Insurance expiry renewal reminders",
          "Customizable loyalty discount coupons"
        ],
        "iconName": "RotateCcw"
      },
      {
        "title": "Live Bay Progress & Ready-for-Delivery Alerts",
        "description": "Keep vehicle owners updated at each milestone: Vehicle Received ➔ Inspection Complete ➔ Washing & Detailing ➔ Ready for Pickup.",
        "highlights": [
          "Reduces repetitive status phone calls by 80%",
          "Digital gate pass generation",
          "Live driver tracking for doorstep drop"
        ],
        "iconName": "Truck"
      },
      {
        "title": "Instant In-Chat Invoice & UPI Settlement",
        "description": "Send complete PDF invoices with payment links. Allow customers to pay via Google Pay, PhonePe, Paytm, or Credit Cards prior to delivery.",
        "highlights": [
          "Instant automated receipt generation",
          "Integrated with major payment gateways",
          "Detailed tax and parts warranty breakdown"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Customer Review & Google Maps Booster",
        "description": "Automatically trigger a 5-star review request after vehicle handover. Boost your Google Business Profile rankings effortlessly.",
        "highlights": [
          "Filters negative feedback to garage manager",
          "Boosts verified Google 5-star ratings",
          "Automates customer satisfaction tracking"
        ],
        "iconName": "Star"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Customer messages 'SERVICE' or scans QR code on car window sticker."
      },
      {
        "step": "02",
        "title": "Vehicle Details & Service Package",
        "desc": "Bot captures vehicle make, model, registration number, and service package."
      },
      {
        "step": "03",
        "title": "Pickup Slot & Bay Scheduling",
        "desc": "Customer picks preferred date, morning pickup slot, and enters address."
      },
      {
        "step": "04",
        "title": "Digital Job Card Approval",
        "desc": "Customer views itemized inspection estimate and taps 'Approve' in WhatsApp."
      },
      {
        "step": "05",
        "title": "UPI Payment & Vehicle Handover",
        "desc": "Customer settles invoice via UPI and receives digital warranty and gate pass."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "BOOK SERVICE",
      "incoming": "Hi! BOOK SERVICE",
      "botGreeting": "Welcome to Apex Auto Care! 🚗 What service does your vehicle need today?",
      "quickButtons": [
        "🔧 Periodic General Service",
        "🛞 Brake & Suspension",
        "❄️ AC Gas & Cooling Check"
      ],
      "userSelection": "🔧 Comprehensive Periodic Service (Hyundai Creta Petrol)",
      "botDetailsPrompt": "Got it! 🚘 Please provide your vehicle registration number and preferred pickup slot:",
      "userDetails": "KA-03-MN-4421, Saturday 10:30 AM • Free Doorstep Pickup (Indiranagar)",
      "cardTitle": "Job Card #APX-4109 Summary",
      "cardDetails": "Hyundai Creta Petrol • Periodic 10,000km Service • Sat 10:30 AM • Doorstep Pickup",
      "cardAction": "Confirm & Pay ₹2,999 Advance",
      "confirmation": "✅ Booking #APX-4109 Confirmed! Driver assigned for vehicle pickup at 10:30 AM. Live status updates enabled 🚗"
    },
    "testimonial": {
      "quote": "Sending job cards with photos on WhatsApp changed our entire garage operation. Estimate approvals happen in under 3 minutes instead of phone tag, and our repeat service rate jumped 35%!",
      "author": "Vikram Malhotra",
      "role": "Managing Director, Apex Multibrand Auto Hub (Bengaluru)",
      "stat": "⏱️ 3-minute average estimate approval time"
    },
    "faqs": [
      {
            "q": "Can mechanics attach photos and video clips of vehicle defects to WhatsApp?",
            "a": "Yes! Technicians can upload inspection photos directly into the job card, which sends a structured interactive approval message to the customer's WhatsApp."
      },
      {
            "q": "Does Wapzio support automated 6-month service due reminders?",
            "a": "Yes. Wapzio automatically calculates service cycles based on booking dates and sends automated WhatsApp follow-ups with one-tap booking buttons."
      },
      {
            "q": "Can customers pay the full bill or an advance deposit through WhatsApp?",
            "a": "You can configure either a token advance booking fee or full invoice payment upon completion with instant UPI / card integration."
      },
      {
            "q": "Can multiple service advisors and mechanics manage WhatsApp on their phones?",
            "a": "Yes! Wapzio's Shared Team Inbox allows your workshop manager, front desk advisor, and billing staff to access customer chats simultaneously from desktop or mobile apps."
      },
      {
            "q": "How does doorstep vehicle pickup scheduling work?",
            "a": "Vehicle owners enter their address, select a morning pickup window, and assign gate pass instructions. Wapzio dispatches driver contact details and real-time tracking links."
      },
      {
            "q": "Can we send automated insurance renewal and pollution (PUC) check reminders?",
            "a": "Yes! Wapzio tracks expiry dates and automatically triggers personalized WhatsApp reminders 15 days in advance with instant booking and policy renewal CTAs."
      }
]
  },
  "doctors-health-clinics": {
    "slug": "doctors-health-clinics",
    "title": "Doctors & Health Clinics",
    "headlineHighlight": "OPD Booking & Lab Report Delivery",
    "subtitle": "Automate patient appointment scheduling, token management, lab report dispatch, and follow-up reminders. HIPAA & medical data privacy compliant on WhatsApp.",
    "badge": "Healthcare & Clinic Automation",
    "iconName": "Stethoscope",
    "tag": "TRUSTED",
    "botName": "CarePoint Health Clinic",
    "botAvatar": "🩺",
    "heroImage": "/assets/images2/WhatsApp Clinic Care Features.png",
    "stats": [
      {
        "value": "0%",
        "label": "Overlapping Double Bookings",
        "desc": "Real-time doctor calendar slot sync"
      },
      {
        "value": "78%",
        "label": "Reduction in No-Shows",
        "desc": "Automated 2-hour pre-visit WhatsApp reminders"
      },
      {
        "value": "< 3s",
        "label": "Instant Lab Report Dispatch",
        "desc": "Encrypted PDF delivery on WhatsApp"
      },
      {
        "value": "100%",
        "label": "Compliant & Secure",
        "desc": "End-to-end encrypted communication"
      }
    ],
    "features": [
      {
        "title": "Automated OPD Slot & Token Scheduling",
        "description": "Let patients choose specialist doctors, available consultation dates, and morning/evening slots without waiting on busy clinic phone lines.",
        "highlights": [
          "Doctor specialty dropdown selector",
          "Live queue token status tracking",
          "Instant clinic location Google Maps pin"
        ],
        "iconName": "Calendar"
      },
      {
        "title": "2-Hour Pre-Appointment SMS/WhatsApp Alerts",
        "description": "Dramatically cut missed appointments. Patients receive automatic reminder messages with one-tap 'Confirm', 'Reschedule', or 'Cancel' buttons.",
        "highlights": [
          "Reduces clinic no-shows by up to 78%",
          "Auto-fills cancelled slots from waitlist",
          "Includes pre-consultation fasting instructions"
        ],
        "iconName": "Clock"
      },
      {
        "title": "Secure PDF Lab & Diagnostic Report Delivery",
        "description": "Send blood test results, X-rays, and prescription PDFs securely to the patient's WhatsApp the second reports are signed off by the lab.",
        "highlights": [
          "Password-protected PDF support",
          "Automates front-desk dispatch workload",
          "One-click doctor prescription re-order"
        ],
        "iconName": "ShieldCheck"
      },
      {
        "title": "Post-Consultation Medication & Follow-Up Reminders",
        "description": "Automate follow-up checkups 7 days after consultation. Send gentle dosage reminders and lifestyle care instructions.",
        "highlights": [
          "Improves patient care adherence",
          "Automates routine chronic illness follow-ups",
          "Collects doctor feedback and NPS ratings"
        ],
        "iconName": "RotateCcw"
      },
      {
        "title": "In-Chat Consultation Fee Collection",
        "description": "Collect OPD fees or teleconsultation charges via UPI before issuing appointment tokens, eliminating cash handling at reception.",
        "highlights": [
          "Supports UPI, cards, and net banking",
          "Instant digital clinic fee receipts",
          "Automatic refunds on doctor leave"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Emergency Triage & FAQs Auto-Bot",
        "description": "Provide instant answers to clinic timings, insurance TPA cashless lists, doctor availability, and emergency contact numbers 24/7.",
        "highlights": [
          "24/7 automated patient support",
          "Insurance TPA cashless empaneled list",
          "Emergency hotline instant routing"
        ],
        "iconName": "MessageCircle"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Patient messages 'APPOINTMENT' or scans clinic QR code."
      },
      {
        "step": "02",
        "title": "Specialist & Slot Selection",
        "desc": "Patient selects doctor specialty and chooses available OPD time slot."
      },
      {
        "step": "03",
        "title": "Patient Details & Token Allocation",
        "desc": "Enters patient name, age, and receives live queue token number."
      },
      {
        "step": "04",
        "title": "In-Chat Consultation Payment",
        "desc": "Patient settles OPD fee via UPI and receives instant appointment slip."
      },
      {
        "step": "05",
        "title": "Lab Reports & Follow-Up Sync",
        "desc": "Receives encrypted digital prescription and follow-up alerts after visit."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "APPOINTMENT",
      "incoming": "Hi! APPOINTMENT",
      "botGreeting": "Welcome to CarePoint Health Clinic 🩺 Please choose a department or doctor:",
      "quickButtons": [
        "🩺 General Physician",
        "🦷 Dental Care & Ortho",
        "👶 Pediatrics & Child Care"
      ],
      "userSelection": "🩺 General Physician (Dr. Shalini Mehta, MD)",
      "botDetailsPrompt": "Please provide patient name, age, and preferred consultation timing:",
      "userDetails": "Rohan Verma, 32 yrs • Tomorrow, 11:30 AM • OPD Visit",
      "cardTitle": "Appointment Token #14 Summary",
      "cardDetails": "Dr. Shalini Mehta (General OPD) • Tomorrow 11:30 AM • Room 3 • CarePoint Indiranagar",
      "cardAction": "Pay ₹600 Consultation Fee",
      "confirmation": "✅ Appointment #CP-2291 Confirmed! Token #14 booked. Clinic Google Maps link sent to WhatsApp 🏥"
    },
    "testimonial": {
      "quote": "Our front desk was previously flooded with 200+ calls daily just for appointment slots and lab reports. Wapzio streamlined everything on WhatsApp. Our no-show rate dropped to under 5%!",
      "author": "Dr. Rajesh Kulkarni",
      "role": "Medical Director, CarePoint Multi-Specialty Clinics (Pune)",
      "stat": "🔻 78% drop in appointment no-shows"
    },
    "faqs": [
      {
            "q": "How do patients book an appointment on WhatsApp?",
            "a": "Patients send a message or click your clinic booking link. The bot guides them to choose a doctor, select an available date and time slot, and confirms the booking with an instant token number."
      },
      {
            "q": "Can we deliver password-protected lab reports and prescriptions?",
            "a": "Yes. Wapzio automatically sends encrypted PDF diagnostic reports, blood test results, and digital prescriptions directly to the patient's WhatsApp once signed off by the lab."
      },
      {
            "q": "Is patient medical data secure and compliant on WhatsApp?",
            "a": "Yes. Wapzio operates directly on Meta's official Cloud API with end-to-end encryption. All medical records, diagnostic PDFs, and patient chats are fully protected and privacy compliant."
      },
      {
            "q": "Can patients reschedule or cancel their clinic appointments directly inside WhatsApp?",
            "a": "Yes. Pre-visit reminder messages include interactive buttons for 'Confirm', 'Reschedule', or 'Cancel', which automatically updates your clinic calendar in real-time."
      },
      {
            "q": "Does Wapzio support automated 2-hour pre-visit appointment reminders?",
            "a": "Yes! Automated WhatsApp reminders are sent 24 hours and 2 hours before the appointment, cutting patient no-shows and missed OPD visits by over 78%."
      },
      {
            "q": "Can multiple clinic receptionists manage appointment chats simultaneously?",
            "a": "Yes, our Shared Team Inbox lets front desk staff, lab technicians, and clinic managers reply from the same verified WhatsApp number across desktop and mobile devices."
      }
]
  },
  "gym-fitness-centres": {
    "slug": "gym-fitness-centres",
    "title": "Gym & Fitness Centres",
    "headlineHighlight": "Membership Sales & Class Bookings",
    "subtitle": "Turn fitness enquiries into paying gym members. Automate membership renewals, free trial passes, personal trainer slot bookings, and nutrition broadcasts on WhatsApp.",
    "badge": "Fitness Club & Gym Automation",
    "iconName": "Dumbbell",
    "tag": "HIGH CONVERSION",
    "botName": "IronPulse Fitness",
    "botAvatar": "💪",
    "heroImage": "/assets/images2/FitZone Gym WhatsApp Fitness Promo.png",
    "stats": [
      {
        "value": "4.5x",
        "label": "Trial Pass Claim Rate",
        "desc": "Instant WhatsApp QR free pass delivery"
      },
      {
        "value": "42%",
        "label": "Higher Membership Renewals",
        "desc": "Automated 7-day expiry reminder sequences"
      },
      {
        "value": "< 5s",
        "label": "Group Class Slot Booking",
        "desc": "Spin, Zumba & CrossFit one-tap reservations"
      },
      {
        "value": "95%",
        "label": "Zero Front-Desk Follow-Up Delay",
        "desc": "24/7 automated membership bot"
      }
    ],
    "features": [
      {
        "title": "Instant Free 1-Day Trial QR Pass",
        "description": "Capture high-intent leads from Instagram ads. Deliver an instant digital WhatsApp QR entry pass with one tap.",
        "highlights": [
          "Instant QR code pass generation",
          "Auto-notifies gym floor manager",
          "Post-workout membership discount offer"
        ],
        "iconName": "Zap"
      },
      {
        "title": "Membership Package Sales & Renewal Engine",
        "description": "Showcase 1-month, 3-month, and annual membership plans with instant payment links and automated expiry alerts.",
        "highlights": [
          "Automated 7-day and 3-day renewal alerts",
          "Zero manual reminder phone calls",
          "Supports monthly recurring auto-debit / EMI"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Group Class & Personal Trainer Booking",
        "description": "Allow members to view daily schedules and book slots for Zumba, Yoga, Spin, HIIT, or personal trainer sessions.",
        "highlights": [
          "Real-time seat capacity caps",
          "Waitlist auto-promotion on cancellation",
          "Trainer schedule sync"
        ],
        "iconName": "Calendar"
      },
      {
        "title": "Daily Workout Plans & Nutrition Broadcasts",
        "description": "Boost member retention and engagement by broadcasting weekly meal plans, workout tips, and fitness challenges.",
        "highlights": [
          "Segmented by beginner vs. advanced goals",
          "98% WhatsApp message open rate",
          "High community engagement"
        ],
        "iconName": "TrendingUp"
      },
      {
        "title": "Member Attendance & QR Access Tracker",
        "description": "Integrate with gym turnstiles and biometric access. Send weekly workout consistency summaries to keep members motivated.",
        "highlights": [
          "Streak badges & milestone rewards",
          "Re-engagement alerts for inactive members",
          "Automated trainer check-in notifications"
        ],
        "iconName": "ShieldCheck"
      },
      {
        "title": "Refer-a-Friend Viral Growth Engine",
        "description": "Encourage members to invite gym buddies on WhatsApp in exchange for free membership extension days.",
        "highlights": [
          "Automated referral tracking links",
          "Instant reward crediting to gym profile",
          "Low-cost member acquisition"
        ],
        "iconName": "Users"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Prospect messages 'JOIN GYM' or scans QR code on gym flyer."
      },
      {
        "step": "02",
        "title": "Membership Package & Tier Selection",
        "desc": "Bot showcases 3-month, annual, and student fitness plans."
      },
      {
        "step": "03",
        "title": "Batch & Preferred Trainer Slot",
        "desc": "Member selects morning/evening batch and start date."
      },
      {
        "step": "04",
        "title": "Instant UPI Membership Payment",
        "desc": "Member completes fee via UPI and receives instant digital invoice."
      },
      {
        "step": "05",
        "title": "Digital QR Entry Pass Activated",
        "desc": "Sends active QR gate pass and personalized workout schedule to WhatsApp."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "JOIN GYM",
      "incoming": "Hi! JOIN GYM",
      "botGreeting": "Welcome to IronPulse Fitness! 💪 Choose your membership package or claim a free trial:",
      "quickButtons": [
        "🔥 3-Month Gold Pass",
        "⚡ 12-Month Pro Plan (Best Value)",
        "🎟️ Claim Free 1-Day Trial"
      ],
      "userSelection": "⚡ 12-Month Pro Plan (Gym + Cardio + Steam)",
      "botDetailsPrompt": "Awesome choice! 🏋️ Please share your name and preferred start date:",
      "userDetails": "Ananya Roy • Starting 1st of next month • Morning Batch (6:00 AM – 8:00 AM)",
      "cardTitle": "12-Month Pro Membership Summary",
      "cardDetails": "All-Access Pass + Free Steam & 2 PT Sessions • Starts 1st • IronPulse Gym",
      "cardAction": "Pay ₹12,999 via UPI / EMI",
      "confirmation": "✅ Membership #IP-9904 Active! Digital QR Entry Pass generated & sent to your WhatsApp 🎟️"
    },
    "testimonial": {
      "quote": "Automated renewal alerts on WhatsApp transformed our cash flow. We went from chasing members on phone calls to having 65% of membership renewals paid before the due date!",
      "author": "Karan Singhania",
      "role": "Founder & Head Coach, IronPulse Fitness (Hyderabad)",
      "stat": "📈 42% increase in on-time renewals"
    },
    "faqs": [
      {
            "q": "How does the automated trial workout pass booking work on WhatsApp?",
            "a": "Prospects message 'TRIAL' from your Instagram bio, Google Maps, or gym flyers. Wapzio automatically collects their fitness goals, preferred time slot, and sends an instant digital entry QR pass."
      },
      {
            "q": "Can we broadcast batch schedule changes or holiday timings to all members?",
            "a": "Yes! Wapzio supports high-deliverability WhatsApp broadcasts to send workout schedules, holiday notices, diet tips, and new batch alerts with open rates above 98%."
      },
      {
            "q": "How does automated membership fee renewal tracking work?",
            "a": "Wapzio connects to your member database and sends personalized renewal reminders 7 days and 2 days before membership expiry with instant UPI payment links."
      },
      {
            "q": "Can personal trainers schedule 1-on-1 coaching sessions through WhatsApp?",
            "a": "Yes! Members can view trainer availability calendars, book personal training slots, and receive automated session reminders directly in chat."
      },
      {
            "q": "Can we send automated daily or weekly workout and nutrition plans?",
            "a": "Yes. You can trigger rich media workout PDFs, calorie guides, and trainer motivation videos directly to members' WhatsApp chats."
      },
      {
            "q": "Does Wapzio charge commissions on gym membership payments?",
            "a": "Zero commission. 100% of membership fees, personal training packages, and supplement sales go directly into your linked bank account."
      }
]
  },
  "handyman-services": {
    "slug": "handyman-services",
    "title": "Handyman Services",
    "headlineHighlight": "Repair Requests & Fast Technician Dispatch",
    "subtitle": "Automate plumbing, electrical, carpentry, and home appliance repair bookings on WhatsApp. Collect photo & video diagnostics, dispatch technicians, and collect instant payments.",
    "badge": "Home Services & Repair Automation",
    "iconName": "Hammer",
    "tag": "HIGH EFFICIENCY",
    "botName": "FixQuick Home Repairs",
    "botAvatar": "🛠️",
    "heroImage": "/assets/images2/Handyman WhatsApp Booking Automation (1).png",
    "stats": [
      {
        "value": "3.5x",
        "label": "Faster Technician Dispatch",
        "desc": "Instant location pin & job triage"
      },
      {
        "value": "94%",
        "label": "First-Visit Resolution Rate",
        "desc": "Photo diagnostic triage before dispatch"
      },
      {
        "value": "< 2 min",
        "label": "Average Job Booking Time",
        "desc": "Automated address & slot confirmation"
      },
      {
        "value": "100%",
        "label": "Digital Job Cards & Invoices",
        "desc": "Paperless transparent repair billing"
      }
    ],
    "features": [
      {
        "title": "Multi-Category Repair Service Selector",
        "description": "Allow homeowners to choose Electrical, Plumbing, AC Servicing, Carpentry, or Painting with standardized service pricing.",
        "highlights": [
          "Categorized service menu with base inspection fees",
          "Emergency urgent repair hotline routing",
          "Transparent diagnostic rate cards"
        ],
        "iconName": "Hammer"
      },
      {
        "title": "Photo & Video Diagnostic Problem Collector",
        "description": "Prompt customers to upload a quick photo or video of the leaking pipe, broken switchboard, or damaged furniture.",
        "highlights": [
          "Enables technicians to carry the right spare parts",
          "Accurate pre-visit repair cost estimates",
          "Prevents unnecessary repeat inspection trips"
        ],
        "iconName": "ShieldCheck"
      },
      {
        "title": "Location Pin & Preferred Arrival Slot Picker",
        "description": "Capture exact Google Maps location pins and let customers pick a convenient 1-hour technician arrival window.",
        "highlights": [
          "Exact GPS pin collection via WhatsApp",
          "Same-day 60-minute express service slots",
          "Technician territory routing"
        ],
        "iconName": "MapPin"
      },
      {
        "title": "Technician Assignment & Live ETA Alerts",
        "description": "Send customer details of the assigned technician including photo, contact number, ID badge verification, and live tracking.",
        "highlights": [
          "Verified technician profile sent to customer",
          "Real-time arrival status updates",
          "Enhanced homeowner safety and trust"
        ],
        "iconName": "Truck"
      },
      {
        "title": "Digital Job Card Approval & Instant In-Chat UPI",
        "description": "Technician submits parts replacement cost on-site. Customer approves and pays the final bill via WhatsApp UPI before job sign-off.",
        "highlights": [
          "One-tap WhatsApp estimate approval",
          "Supports UPI, cards, and digital wallets",
          "Instant PDF warranty receipt"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Post-Service Warranty & Feedback Collector",
        "description": "Automatically log 30-day service warranty. Send automated follow-up messages 24 hours later to verify repair satisfaction.",
        "highlights": [
          "30-day service warranty guarantee badge",
          "Automated Google Maps review booster",
          "Customer satisfaction NPS tracking"
        ],
        "iconName": "Star"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Customer messages 'FIX SERVICE' or taps ad link."
      },
      {
        "step": "02",
        "title": "Service Type & Issue Description",
        "desc": "Customer selects repair category and uploads photo of fault."
      },
      {
        "step": "03",
        "title": "Location Pin & Preferred Time Window",
        "desc": "Customer shares WhatsApp GPS location and preferred arrival slot."
      },
      {
        "step": "04",
        "title": "Technician Assigned & Dispatched",
        "desc": "Customer receives technician profile, ID photo, and estimated arrival time."
      },
      {
        "step": "05",
        "title": "Digital Job Sign-Off & UPI Payment",
        "desc": "Customer reviews digital job card and pays invoice with 30-day warranty."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "FIX SERVICE",
      "incoming": "Hi! FIX SERVICE",
      "botGreeting": "Welcome to FixQuick Home Repairs! 🛠️ Select the repair service you need today:",
      "quickButtons": [
        "⚡ Electrical Repair",
        "🚰 Plumbing & Pipe Leak",
        "🔨 Carpentry & Furniture"
      ],
      "userSelection": "🚰 Emergency Bathroom Pipe Leakage Repair",
      "botDetailsPrompt": "Please share your location address and preferred technician arrival time:",
      "userDetails": "Flat 402, Green Glen Layout, Bellandur • ASAP / Today within 1 hour",
      "cardTitle": "Service Booking #HM-5512 Summary",
      "cardDetails": "Plumbing Inspection & Leak Repair • Verified Plumber • Bellandur • ETA: 45 mins",
      "cardAction": "Pay ₹249 Inspection Fee",
      "confirmation": "✅ Request #HM-5512 Confirmed! Technician Manoj is en route (ETA: 35 mins). Live tracking link sent 🔧"
    },
    "testimonial": {
      "quote": "Collecting photos of broken parts before sending out technicians reduced our repeat trips by 40%. Our customers love getting technician IDs and live arrival alerts on WhatsApp!",
      "author": "Sanjay Deshmukh",
      "role": "Operations Head, FixQuick Home Services (Delhi NCR)",
      "stat": "🚀 94% first-visit fix rate"
    },
    "faqs": [
      {
            "q": "How are technician dispatch and emergency home repair requests handled?",
            "a": "Customers select their issue (plumbing, electrical, AC repair, carpentry), share their location or address, and Wapzio matches the nearest available technician while sharing live tracking details."
      },
      {
            "q": "Can customers approve repair estimates and pay online before work starts?",
            "a": "Yes. Technicians can send itemized quotes directly to WhatsApp, which customers can approve and pay with an instant UPI link with 0% platform transaction fees."
      },
      {
            "q": "Can homeowners upload photos or videos of the repair issue?",
            "a": "Yes. Wapzio allows clients to attach pictures of leaking pipes, electrical boards, or broken appliances so technicians arrive with the correct tools and spare parts."
      },
      {
            "q": "Does Wapzio support post-service warranty registration and feedback?",
            "a": "Yes! Once a job is completed, Wapzio automatically delivers a digital warranty card and requests a 5-star Google review to grow your local reputation."
      },
      {
            "q": "Can multiple service dispatchers manage appointments simultaneously?",
            "a": "Yes, Wapzio's Shared Team Inbox allows multiple coordinators and field managers to assign jobs and message homeowners from one centralized WhatsApp number."
      }
]
  },
  "pest-control-businesses": {
    "slug": "pest-control-businesses",
    "title": "Pest Control Businesses",
    "headlineHighlight": "Inspection Bookings & AMC Contracts",
    "subtitle": "Automate residential and commercial pest control bookings on WhatsApp. Schedule annual maintenance contracts (AMC), send pre-treatment guidelines, and collect renewals.",
    "badge": "Pest Management & AMC Automation",
    "iconName": "ShieldCheck",
    "tag": "HIGH RETENTION",
    "botName": "ShieldPest Solutions",
    "botAvatar": "🛡️",
    "heroImage": "/assets/images2/WhatsApp Pest Control Service Banner.png",
    "stats": [
      {
        "value": "3.2x",
        "label": "Higher AMC Contract Sales",
        "desc": "Automated 1-year and 2-year package checkout"
      },
      {
        "value": "96%",
        "label": "On-Time Service Renewals",
        "desc": "Automated quarterly treatment reminders"
      },
      {
        "value": "< 1 min",
        "label": "Instant Property Quotation",
        "desc": "Square footage based price calculator"
      },
      {
        "value": "100%",
        "label": "Safety Guideline Adherence",
        "desc": "Pre & post treatment PDF instructions"
      }
    ],
    "features": [
      {
        "title": "Property Size & Pest Problem Price Calculator",
        "description": "Let clients choose treatment type (Cockroach, Termite, Bed Bug, Rodent) and select property size (1BHK, 2BHK, Villa, Office) for instant quotes.",
        "highlights": [
          "Instant automated price quotes based on sq.ft",
          "Odorless herbal vs. chemical chemical options",
          "Residential vs. Commercial rate cards"
        ],
        "iconName": "ShieldCheck"
      },
      {
        "title": "Annual Maintenance Contract (AMC) Renewal Engine",
        "description": "Automate recurring quarterly service bookings. Send WhatsApp reminders 10 days before the next scheduled maintenance visit.",
        "highlights": [
          "Automates 3-visit and 4-visit AMC cycles",
          "Drives predictable recurring business revenue",
          "Reduces contract churn by over 50%"
        ],
        "iconName": "RotateCcw"
      },
      {
        "title": "Pre & Post Treatment Safety Instructions",
        "description": "Send automated WhatsApp guidelines before the team arrives: food covering steps, pet safety precautions, and post-spray ventilation tips.",
        "highlights": [
          "PDF safety advisory cards sent to WhatsApp",
          "Ensures compliance and customer peace of mind",
          "Reduces customer anxiety and inquiries"
        ],
        "iconName": "Clock"
      },
      {
        "title": "Commercial Audit & Certificate Generator",
        "description": "Instantly issue digital pest management compliance certificates and inspection reports for restaurants, cafes, and warehouses.",
        "highlights": [
          "Food safety compliance audit certificates",
          "Timestamped digital technician sign-offs",
          "Instant PDF download to client WhatsApp"
        ],
        "iconName": "Calendar"
      },
      {
        "title": "Instant In-Chat Advance & AMC Settlement",
        "description": "Collect booking deposits or full 1-year AMC fees via WhatsApp UPI, Net Banking, or Credit Cards with zero payment friction.",
        "highlights": [
          "Supports split installment payments",
          "Automated GST invoices sent to WhatsApp",
          "Instant payment receipt verification"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Service Feedback & Google Review Collector",
        "description": "Trigger automated customer satisfaction checkups 72 hours after treatment to verify pest eradication and collect 5-star ratings.",
        "highlights": [
          "Automates Google Business review generation",
          "Identifies any re-infestation for free warranty touchup",
          "Boosts local SEO rankings"
        ],
        "iconName": "Star"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Customer messages 'PEST CONTROL' or scans sticker."
      },
      {
        "step": "02",
        "title": "Pest Type & Property Size",
        "desc": "Customer selects infestation issue (e.g. Cockroach / Termite) and property size."
      },
      {
        "step": "03",
        "title": "Quotation & Package Selection",
        "desc": "Bot calculates price for Single Visit vs. 1-Year AMC (3 Visits) with discount."
      },
      {
        "step": "04",
        "title": "Slot Reservation & UPI Checkout",
        "desc": "Customer selects date/time slot and pays booking amount via UPI."
      },
      {
        "step": "05",
        "title": "Safety Guidelines & Service Sync",
        "desc": "Customer receives preparation checklist and technician dispatch alert."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "PEST CONTROL",
      "incoming": "Hi! PEST CONTROL",
      "botGreeting": "Welcome to ShieldPest Solutions! 🐜 What type of treatment does your property require?",
      "quickButtons": [
        "🪳 Cockroach Herbal (Odorless)",
        "🐜 Termite 5-Yr Warranty Plan",
        "🦟 Bed Bug Complete Eradication"
      ],
      "userSelection": "🪳 2BHK Odorless Herbal Cockroach Treatment + 1-Yr AMC",
      "botDetailsPrompt": "Please share your property address and preferred inspection / service slot:",
      "userDetails": "2BHK (1,150 sq.ft), Sector 4, HSR Layout • Sunday, 10:00 AM",
      "cardTitle": "Pest Control AMC #SP-7734 Summary",
      "cardDetails": "Herbal Cockroach Control (1-Year AMC / 3 Visits) • Sun 10:00 AM • Non-Toxic & Child-Safe",
      "cardAction": "Pay ₹1,850 via UPI / Card",
      "confirmation": "✅ Booking #SP-7734 Confirmed! Service expert assigned for Sunday at 10:00 AM. Pre-service checklist sent 🛡️"
    },
    "testimonial": {
      "quote": "Managing AMC renewals manually for 1,200 residential clients was a nightmare. With Wapzio, our quarterly treatment reminders run on autopilot and renew 96% on time!",
      "author": "Praveen Rao",
      "role": "Managing Director, ShieldPest Care (Bengaluru)",
      "stat": "🔄 96% on-time AMC renewal rate"
    },
    "faqs": [
      {
            "q": "How does Wapzio generate automated pest treatment quotes?",
            "a": "The bot asks property type (1BHK/2BHK/Villa/Commercial) and pest type (termites, cockroaches, bedbugs), then immediately calculates and presents tiered treatment plans and pricing."
      },
      {
            "q": "Can we schedule automated AMC renewal reminders 3 months after treatment?",
            "a": "Yes. Wapzio tracks warranty validity and automatically messages homeowners 10 days before their next preventive spray or annual maintenance contract (AMC) renewal."
      },
      {
            "q": "How do customers book inspection slots on WhatsApp?",
            "a": "Homeowners pick their preferred date, morning/afternoon time window, and share their location pin for immediate technician routing and dispatch."
      },
      {
            "q": "Can technicians share chemical safety certificates and preparation guides?",
            "a": "Yes! Wapzio automatically dispatches pre-service preparation instructions (e.g., clearing kitchen utensils, pet safety tips) and government safety compliance certificates via PDF."
      },
      {
            "q": "Does Wapzio support instant UPI payment collection for pest services?",
            "a": "Yes. Send automated advance booking deposits or full payment links with dynamic QR codes. Confirmations and GST tax invoices are generated instantly."
      }
]
  },
  "restaurant-bars": {
    "slug": "restaurant-bars",
    "title": "Restaurant & Bars",
    "headlineHighlight": "Digital Menus, Takeaway & Table Booking",
    "subtitle": "Eliminate hefty 30% aggregator commissions. Automate direct WhatsApp food delivery orders, table reservations, digital menus, and weekend promo broadcasts.",
    "badge": "Direct Restaurant Commerce",
    "iconName": "UtensilsCrossed",
    "tag": "PROVEN ROI",
    "botName": "The Olive Garden Bistro",
    "botAvatar": "🍽️",
    "heroImage": "/assets/images2/WhatsApp Restaurant Ordering Infographic.png",
    "stats": [
      {
        "value": "0%",
        "label": "Aggregator Commission",
        "desc": "Keep 100% of your restaurant profits"
      },
      {
        "value": "4.8x",
        "label": "Higher Repeat Orders",
        "desc": "Personalized WhatsApp weekend re-order promos"
      },
      {
        "value": "< 15s",
        "label": "Table Reservation Time",
        "desc": "Automated party size & slot confirmation"
      },
      {
        "value": "100%",
        "label": "Direct POS & KOT Sync",
        "desc": "Automated kitchen order ticket printing"
      }
    ],
    "features": [
      {
        "title": "Visual Interactive WhatsApp Food Menu",
        "description": "Allow guests to browse mouth-watering dish photos, customize toppings, select spice levels, and add combos directly in chat.",
        "highlights": [
          "High-res photo catalog with category tabs",
          "Veg / Non-Veg / Vegan dietary filters",
          "Custom addon selectors (Extra Cheese, Dips)"
        ],
        "iconName": "UtensilsCrossed"
      },
      {
        "title": "Direct Doorstep Food Delivery & Takeaway",
        "description": "Receive food delivery orders directly on WhatsApp. Capture GPS delivery addresses, calculate distance fees, and collect UPI payments.",
        "highlights": [
          "0% commission fees on every order",
          "Direct delivery driver dispatch alerts",
          "Live order status: Prepping ➔ Dispatched ➔ Delivered"
        ],
        "iconName": "Truck"
      },
      {
        "title": "Automated Table Reservation Bot",
        "description": "Let diners reserve tables for dinner, weekend brunches, or private parties with instant guest count and seating preference capture.",
        "highlights": [
          "Indoor vs. Outdoor Rooftop seating selection",
          "Prevents double-booking table chaos",
          "Sends WhatsApp reservation voucher code"
        ],
        "iconName": "Calendar"
      },
      {
        "title": "Weekend Specials & Happy Hour Broadcasts",
        "description": "Broadcast irresistible Friday evening cocktail promos, chef's specials, and live music event updates to your loyal diner database.",
        "highlights": [
          "98% WhatsApp open rate vs. 15% on email",
          "One-tap 'Reserve Now' promo buttons",
          "Boosts slow weekday footfall by 40%"
        ],
        "iconName": "TrendingUp"
      },
      {
        "title": "Instant In-Chat UPI & Bill Settlement",
        "description": "Generate instant dynamic UPI payment links or QR codes. Diners pay in seconds with auto-verification and digital PDF bill receipt.",
        "highlights": [
          "Integrates with UPI, Cards, and Net Banking",
          "Supports table split-billing calculations",
          "Automatic tip and service charge support"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Dine-In Table QR Ordering & Review Booster",
        "description": "Place QR codes on restaurant tables for contactless ordering. Trigger an automated Google Maps review request after dessert.",
        "highlights": [
          "Reduces table turn time by 18 minutes",
          "Eliminates physical menu printing costs",
          "Drives 5-star Google reviews effortlessly"
        ],
        "iconName": "Star"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Diner messages 'BOOK TABLE' or scans tabletop QR code."
      },
      {
        "step": "02",
        "title": "Menu / Table Reservation Picker",
        "desc": "Customer selects whether they want to reserve a table or order food delivery."
      },
      {
        "step": "03",
        "title": "Guest Count, Seating & Time Slot",
        "desc": "Customer picks date, 8:30 PM slot, 4 guests, and rooftop seating."
      },
      {
        "step": "04",
        "title": "In-Chat Token Payment",
        "desc": "Customer pays booking deposit via UPI and receives instant reservation pass."
      },
      {
        "step": "05",
        "title": "Kitchen Sync & Welcome Alert",
        "desc": "Host receives table reservation slip and greets guests upon arrival."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "BOOK TABLE",
      "incoming": "Hi! BOOK TABLE",
      "botGreeting": "Welcome to The Olive Garden Bistro! 🍽️ How can we serve you today?",
      "quickButtons": [
        "🍷 Reserve a Table",
        "🍕 Direct Food Delivery Menu",
        "🎉 Party & Event Booking"
      ],
      "userSelection": "🍷 Rooftop Candlelight Table for 4 Guests",
      "botDetailsPrompt": "Please share date, arrival time, and any special seating preferences:",
      "userDetails": "Friday, 8:30 PM • 4 Guests • Outdoor Rooftop Seating • Anniversary Special",
      "cardTitle": "Table Reservation #OG-8812 Summary",
      "cardDetails": "The Olive Garden Bistro • Friday 8:30 PM • Table #R-12 (Rooftop 4 Pax) • Free Valet Parking",
      "cardAction": "Pay ₹500 Table Advance",
      "confirmation": "✅ Table #R-12 Reserved! Confirmation code: OG-8812. Welcome drinks & valet parking reserved 🥂"
    },
    "testimonial": {
      "quote": "Switching our direct delivery and table booking to Wapzio saved us over ₹85,000 every month in third-party food app commissions while building our own loyal diner list!",
      "author": "Chef Matteo Rossi",
      "role": "Founder & Executive Chef, The Olive Garden Bistro (Goa)",
      "stat": "💰 ₹85,000+ monthly commission savings"
    },
    "faqs": [
      {
            "q": "How do table reservations and instant guest confirmations work?",
            "a": "Guests choose party size, date, time slot, and indoor/outdoor seating preferences. Wapzio checks live table capacity and instantly confirms the booking with a digital pass and location pin."
      },
      {
            "q": "Can customers place direct food orders from WhatsApp for dine-in or delivery?",
            "a": "Yes! Customers can browse high-res digital menus, customize food options (spice level, add-ons), place delivery orders, and pay with zero aggregator commissions."
      },
      {
            "q": "Can we broadcast weekend brunch specials and event invites to past diners?",
            "a": "Yes. Send rich media WhatsApp broadcasts with photos, discount codes, and live music event RSVPs with over 98% open rates."
      },
      {
            "q": "How are kitchen order tickets (KOT) handled during rush hours?",
            "a": "Orders placed on WhatsApp sync instantly to your kitchen dashboard or thermal printers with itemized notes, dietary flags, and delivery addresses."
      },
      {
            "q": "Can guests settle their restaurant bill directly on WhatsApp via UPI?",
            "a": "Yes! Diners can scan a table QR code to request their bill, apply loyalty discounts, and complete payment via Google Pay, PhonePe, or Cards in seconds."
      }
]
  },
  "salon-owners": {
    "slug": "salon-owners",
    "title": "Salon & Spa Owners",
    "headlineHighlight": "Stylist Appointments & Loyalty Rewards",
    "subtitle": "Fill open salon chairs and spa treatment rooms automatically. Enable 24/7 WhatsApp stylist booking, collect deposits, send appointment reminders, and run loyalty campaigns.",
    "badge": "Beauty & Wellness Automation",
    "iconName": "Sparkles",
    "tag": "TOP RATED",
    "botName": "GlamStudio Unisex Salon",
    "botAvatar": "✂️",
    "heroImage": "/assets/images2/Glow & Grace WhatsApp Booking Collage.png",
    "stats": [
      {
        "value": "3.6x",
        "label": "More Weekend Appointments",
        "desc": "24/7 automated booking without phone tag"
      },
      {
        "value": "88%",
        "label": "Less Appointment No-Shows",
        "desc": "Automated 3-hour pre-visit WhatsApp reminders"
      },
      {
        "value": "45%",
        "label": "Higher Service Upselling",
        "desc": "Automated hair spa & facial package add-ons"
      },
      {
        "value": "100%",
        "label": "Zero Stylist Double-Booking",
        "desc": "Live chair & beautician calendar sync"
      }
    ],
    "features": [
      {
        "title": "24/7 Interactive Stylist & Service Booking",
        "description": "Let clients choose Haircut, Hair Spa, Keratin, Hydra Facial, Manicure, or Bridal makeup with their favorite senior stylist.",
        "highlights": [
          "Senior stylist vs. master artist selector",
          "Visual price and service duration breakdown",
          "Direct calendar availability sync"
        ],
        "iconName": "Sparkles"
      },
      {
        "title": "Automated Appointment Deposit Collection",
        "description": "Collect a small advance booking fee or 100% service prepayment via WhatsApp UPI to completely eliminate costly no-shows.",
        "highlights": [
          "Drastically cuts salon chair vacancy loss",
          "Automatic deposit adjustment in final bill",
          "Instant digital booking voucher"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "3-Hour WhatsApp Pre-Appointment Reminders",
        "description": "Send automated appointment confirmation and reminder alerts with one-tap 'Confirm', 'Reschedule', or 'Get Directions' buttons.",
        "highlights": [
          "Reduces missed appointments by 88%",
          "Auto-promotes waiting list on cancellations",
          "Includes Google Maps navigation link"
        ],
        "iconName": "Clock"
      },
      {
        "title": "Loyalty Points & 45-Day Haircut Re-Order Bot",
        "description": "Wapzio logs client visit intervals and automatically sends a personalized WhatsApp reminder 45 days after their last haircut or root touch-up.",
        "highlights": [
          "Drives steady repeat monthly footfall",
          "Automates birthday & anniversary discount offers",
          "Live loyalty point balance balance lookup"
        ],
        "iconName": "RotateCcw"
      },
      {
        "title": "Add-On Upselling & Treatment Combos",
        "description": "When a client books a haircut, the bot intelligently suggests complementary services: 'Add an Intensive Hair Spa for just ₹799?'.",
        "highlights": [
          "Boosts average bill value by 30-45%",
          "One-tap combo package acceptance",
          "Customized for men's and women's grooming"
        ],
        "iconName": "TrendingUp"
      },
      {
        "title": "Post-Service Selfie & Google Review Collector",
        "description": "Send a friendly follow-up 2 hours after the appointment thanking the client and inviting them to share a Google review.",
        "highlights": [
          "Drives authentic 5-star salon reviews",
          "Collects customer photo testimonials",
          "Boosts local salon discovery on Google Maps"
        ],
        "iconName": "Star"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Client messages 'BOOK SALON' or scans salon card QR code."
      },
      {
        "step": "02",
        "title": "Service Menu & Stylist Picker",
        "desc": "Client chooses Hair Botox / Facial and selects preferred Senior Stylist."
      },
      {
        "step": "03",
        "title": "Date & Time Slot Selection",
        "desc": "Client picks Saturday 3:00 PM slot with live chair availability check."
      },
      {
        "step": "04",
        "title": "In-Chat Token Advance UPI",
        "desc": "Client pays token fee via UPI to guarantee stylist booking."
      },
      {
        "step": "05",
        "title": "Instant Calendar Confirmation",
        "desc": "Client receives appointment pass, stylist notification, and directions pin."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "BOOK SALON",
      "incoming": "Hi! BOOK SALON",
      "botGreeting": "Welcome to GlamStudio Unisex Salon! ✂️ Select your grooming or beauty services:",
      "quickButtons": [
        "💇 Hair Botox & Styling",
        "💅 Manicure / Pedicure Spa",
        "✨ Hydra Facial Glow"
      ],
      "userSelection": "💇 Hair Botox Treatment + Senior Stylist Haircut",
      "botDetailsPrompt": "Please select your preferred senior stylist and appointment time:",
      "userDetails": "Senior Stylist Priya • Saturday, 3:00 PM • Approx duration: 90 mins",
      "cardTitle": "Salon Booking #GS-3310 Summary",
      "cardDetails": "Hair Botox + Styling • Senior Stylist Priya • Saturday 3:00 PM • GlamStudio Indiranagar",
      "cardAction": "Pay ₹2,400 via UPI / Card",
      "confirmation": "✅ Appointment #GS-3310 Confirmed! Stylist Priya has reserved your 3:00 PM Saturday chair. See you soon ✨"
    },
    "testimonial": {
      "quote": "Before Wapzio, weekend walk-ins and phone calls were chaotic, and we lost thousands to missed appointments. Now clients book on WhatsApp, pay advance deposits, and our no-show rate is virtually zero!",
      "author": "Pooja Hegde",
      "role": "Founder & Creative Director, GlamStudio Unisex Salons (Mumbai)",
      "stat": "✂️ 88% reduction in appointment no-shows"
    },
    "faqs": [
      {
            "q": "Can clients pick specific hair stylists or beauticians when booking appointments?",
            "a": "Yes! The bot shows your staff roster, specialty services, and live chair availability so clients can book their favorite stylist seamlessly."
      },
      {
            "q": "Does Wapzio send automated reminders to reduce salon no-shows?",
            "a": "Yes. Automated WhatsApp reminders are sent 24 hours and 2 hours before the appointment with one-tap confirmation buttons, reducing missed slots by over 80%."
      },
      {
            "q": "Can clients view photo catalogs of nail art, hair colors, and bridal packages?",
            "a": "Yes! Wapzio allows you to showcase categorized image catalogs with transparent service pricing and estimated appointment durations directly inside chat."
      },
      {
            "q": "How are booking deposits and bridal package advances collected?",
            "a": "You can configure mandatory 20% or 50% advance deposits via UPI to secure high-value bridal and spa slots, protecting your stylists against last-minute cancellations."
      },
      {
            "q": "Can we automatically send hair care tips and re-booking reminders after 4 weeks?",
            "a": "Yes! Wapzio triggers automatic follow-ups 4 weeks after haircuts or hair spas with personalized loyalty discounts to keep your appointment book full."
      }
]
  },
  "tours-and-travels": {
    "slug": "tours-and-travels",
    "title": "Tours & Travels",
    "headlineHighlight": "Holiday Packages & Instant PDF Itineraries",
    "subtitle": "Convert travel inquiries into booked vacations 10x faster. Automate itinerary PDF delivery, customized holiday quotes, flight & visa document collection, and payment installments.",
    "badge": "Travel Agency & Tour Automation",
    "iconName": "Compass",
    "tag": "HIGH VALUE",
    "botName": "Wanderlust Holidays",
    "botAvatar": "✈️",
    "heroImage": "/assets/images2/WanderNest WhatsApp Travel Automation.png",
    "stats": [
      {
        "value": "4.2x",
        "label": "Higher Lead Conversion",
        "desc": "Instant customized WhatsApp PDF itineraries"
      },
      {
        "value": "< 10s",
        "label": "Quotation Delivery Time",
        "desc": "Zero manual delay in sending travel quotes"
      },
      {
        "value": "95%",
        "label": "Document Collection Rate",
        "desc": "Instant passport & visa photo upload via chat"
      },
      {
        "value": "100%",
        "label": "Automated Travel Milestone Sync",
        "desc": "Pre-departure flight, hotel & guide alerts"
      }
    ],
    "features": [
      {
        "title": "Instant Customized Holiday PDF Itineraries",
        "description": "Send gorgeous day-by-day vacation itineraries (Bali, Dubai, Europe, Maldives, Kashmir) with hotel options and inclusions directly to WhatsApp.",
        "highlights": [
          "Instant downloadable branded PDF brochures",
          "Customizable budget vs. luxury hotel tiers",
          "Includes day-wise sightseeing highlights"
        ],
        "iconName": "Compass"
      },
      {
        "title": "Passport, Visa & Document Collector",
        "description": "Eliminate messy email threads. Allow travelers to upload passport copies, photos, and flight preferences securely inside WhatsApp chat.",
        "highlights": [
          "Automatic document compression and storage",
          "Visa requirement checklist bot",
          "Pre-travel checklist verification"
        ],
        "iconName": "ShieldCheck"
      },
      {
        "title": "Automated Installment Payment & Token Links",
        "description": "Collect booking token advances (e.g. ₹15,000) and automate reminder schedules for remaining installment balances before departure.",
        "highlights": [
          "Supports split installment schedules",
          "Instant automated payment receipts",
          "Integrated with major payment gateways"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Pre-Departure & Live Trip Milestone Alerts",
        "description": "Keep travelers excited and well-prepared with automated alerts: 'Flight in 24 Hours ➔ Hotel Voucher ➔ Driver Contact at Airport'.",
        "highlights": [
          "Automates driver and tour guide contacts",
          "Reduces panic travel support calls by 90%",
          "Includes local currency and weather advice"
        ],
        "iconName": "Truck"
      },
      {
        "title": "Seasonal Holiday Campaign Broadcasts",
        "description": "Broadcast limited-period Summer Holiday, Diwali, or New Year group departure deals to your travel customer database.",
        "highlights": [
          "High-converting segmented holiday promos",
          "Direct one-tap 'Book Itinerary' buttons",
          "98% WhatsApp delivery and open rate"
        ],
        "iconName": "TrendingUp"
      },
      {
        "title": "Post-Trip Photo Review & Referral Engine",
        "description": "Collect vacation photos and 5-star Google / TripAdvisor reviews automatically 2 days after travelers return home.",
        "highlights": [
          "Generates authentic travel photo reviews",
          "Automates referral loyalty travel vouchers",
          "Builds lifelong repeat traveler community"
        ],
        "iconName": "Star"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Traveler messages 'PLAN TRIP' or clicks holiday social ad."
      },
      {
        "step": "02",
        "title": "Destination & Travel Preferences",
        "desc": "Traveler selects destination (e.g. Bali / Dubai), dates, and traveler count."
      },
      {
        "step": "03",
        "title": "Instant WhatsApp PDF Itinerary",
        "desc": "Bot generates day-by-day plan with hotel tiers, inclusions, and flight options."
      },
      {
        "step": "04",
        "title": "Token Advance & Document Upload",
        "desc": "Traveler pays booking deposit via UPI and uploads passport copies."
      },
      {
        "step": "05",
        "title": "Live Vouchers & Trip Alerts",
        "desc": "Traveler receives flight tickets, hotel vouchers, and driver contact on WhatsApp."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "PLAN TRIP",
      "incoming": "Hi! PLAN TRIP",
      "botGreeting": "Welcome to Wanderlust Holidays! ✈️ Where is your dream vacation destination?",
      "quickButtons": [
        "🏝️ Bali 5D/4N Couple Getaway",
        "🏔️ Kashmir Valley 6D Luxury",
        "🏰 Dubai 5D/4N Family Tour"
      ],
      "userSelection": "🏝️ Bali 5D/4N Couple Getaway (Luxury Villa + Private Pool)",
      "botDetailsPrompt": "Please share travel dates, departure city, and number of travelers:",
      "userDetails": "15th Nov – 20th Nov • 2 Adults • Ex-Bengaluru Flights Included • Honeymoon Setup",
      "cardTitle": "Bali Holiday Package #WL-6204 Summary",
      "cardDetails": "5D/4N Luxury Pool Villa + Daily Breakfast + Airport Transfers + Visa & Flights Included",
      "cardAction": "Pay ₹15,000 Advance Token",
      "confirmation": "✅ Booking #WL-6204 Confirmed! Detailed PDF Itinerary & Flight Vouchers sent to your WhatsApp 🌴"
    },
    "testimonial": {
      "quote": "Sending customized PDF holiday itineraries in under 10 seconds on WhatsApp doubled our booking conversion rate. Travelers love getting their hotel vouchers and driver info right on WhatsApp!",
      "author": "Rohan Varma",
      "role": "Founder & Director, Wanderlust Global Holidays (Delhi)",
      "stat": "📈 4.2x increase in holiday conversions"
    },
    "faqs": [
      {
            "q": "Can we automatically dispatch day-wise travel itineraries and PDF brochures on WhatsApp?",
            "a": "Yes! When travellers select a destination (e.g. Dubai, Bali, Kashmir), Wapzio immediately sends high-resolution PDF day-wise itineraries, hotel options, and package inclusions."
      },
      {
            "q": "How does Wapzio collect passport details and travel advance payments?",
            "a": "The bot securely collects traveler passport scans, dates of birth, meal preferences, and collects 50% advance package deposits via integrated UPI and credit card links."
      },
      {
            "q": "Can we send automated flight alerts, visa updates, and packing checklists?",
            "a": "Yes! Send automated milestone alerts including flight ticket PDFs, visa grant updates, weather forecasts, and emergency tour guide contacts."
      },
      {
            "q": "Can multiple tour managers and visa agents use the same WhatsApp number?",
            "a": "Yes. Wapzio's Shared Team Inbox allows your entire sales and support team to chat with travelers simultaneously with internal notes and team assignment tags."
      },
      {
            "q": "Does Wapzio support holiday package broadcasts during festival seasons?",
            "a": "Yes! Broadcast early-bird holiday deals (Diwali, Summer, New Year) to thousands of past travelers with high deliverability and instant one-tap enquiry buttons."
      }
]
  },
  "yoga-wellness": {
    "slug": "yoga-wellness",
    "title": "Yoga & Wellness Studios",
    "headlineHighlight": "Class Passes & Retreat Registrations",
    "subtitle": "Grow your yoga and holistic wellness community. Automate studio batch bookings, monthly pass renewals, retreat registrations, and daily mindfulness tips on WhatsApp.",
    "badge": "Holistic Wellness & Studio Automation",
    "iconName": "Heart",
    "tag": "COMMUNITY CHOICE",
    "botName": "Prana Yoga & Wellness Sanctuary",
    "botAvatar": "🧘‍♀️",
    "heroImage": "/assets/images2/WhatsApp Yoga Studio Wellness Mockup.png",
    "stats": [
      {
        "value": "3.9x",
        "label": "Higher Trial Class Signups",
        "desc": "Instant WhatsApp trial class reservation"
      },
      {
        "value": "50%",
        "label": "Faster Retreat Sell-Outs",
        "desc": "Automated wellness retreat registration"
      },
      {
        "value": "< 5s",
        "label": "Studio Class Slot Booking",
        "desc": "Hatha, Vinyasa & Sound Bath reservations"
      },
      {
        "value": "92%",
        "label": "Monthly Pass Renewal Rate",
        "desc": "Automated friendly renewal reminders"
      }
    ],
    "features": [
      {
        "title": "24/7 Studio Class Slot & Batch Reservation",
        "description": "Let practitioners view weekly timetables and book morning or evening slots for Hatha Yoga, Ashtanga, Yin Yoga, or Sound Bath meditation.",
        "highlights": [
          "Studio vs. Zoom live class selector",
          "Real-time mat capacity cap limits",
          "Instant cancellation and waitlist reallocation"
        ],
        "iconName": "Calendar"
      },
      {
        "title": "Monthly Unlimited Pass & Drop-In Checkout",
        "description": "Sell 10-class passes, monthly unlimited memberships, and weekend workshop tickets directly inside WhatsApp chat.",
        "highlights": [
          "Instant dynamic UPI payment links",
          "Digital QR pass generation for studio check-in",
          "Automated pass expiry and renewal reminders"
        ],
        "iconName": "CreditCard"
      },
      {
        "title": "Wellness Retreat Registration & Itinerary Bot",
        "description": "Showcase upcoming weekend wellness and meditation retreats (Rishikesh, Goa, Bali) with room types, meal plans, and booking deposits.",
        "highlights": [
          "Room type and dietary preference picker",
          "Installment payment schedules",
          "Automated retreat packing checklist delivery"
        ],
        "iconName": "Compass"
      },
      {
        "title": "Daily Mindfulness & Pranayama Broadcasts",
        "description": "Inspire your community with daily morning wellness quotes, pranayama breathing exercises, and Ayurvedic lifestyle tips.",
        "highlights": [
          "Nurtures a tight-knit loyal yoga tribe",
          "98% WhatsApp open rate",
          "High community engagement and retention"
        ],
        "iconName": "TrendingUp"
      },
      {
        "title": "Personalized Wellness Consultation Intake",
        "description": "Collect health goals, physical flexibility level, past injuries, and dietary habits in a calm, guided conversational WhatsApp flow.",
        "highlights": [
          "Pre-class instructor briefing sync",
          "Personalized yoga style recommendations",
          "Maintains confidential health records"
        ],
        "iconName": "ShieldCheck"
      },
      {
        "title": "Refer-a-Soul Tribe Growth Engine",
        "description": "Empower members to gift a free trial yoga pass to friends on WhatsApp. Reward referrers with workshop discounts.",
        "highlights": [
          "Viral organic member acquisition",
          "Automated referral tracking links",
          "Fosters community wellness culture"
        ],
        "iconName": "Users"
      }
    ],
    "workflowSteps": [
      {
        "step": "01",
        "title": "Customer Types Trigger Keyword",
        "desc": "Practitioner messages 'YOGA PASS' or scans studio card."
      },
      {
        "step": "02",
        "title": "Practice Style & Batch Selection",
        "desc": "Selects Hatha / Sound Bath and picks Morning 6:30 AM batch."
      },
      {
        "step": "03",
        "title": "Membership Plan & Studio / Online",
        "desc": "Chooses 30-Day Unlimited All-Access Pass with mat inclusion."
      },
      {
        "step": "04",
        "title": "In-Chat Instant UPI Checkout",
        "desc": "Completes payment via UPI and receives digital studio membership pass."
      },
      {
        "step": "05",
        "title": "Orientation Guide & Pass Sync",
        "desc": "Receives digital entry pass, preparation guidelines, and instructor details."
      }
    ],
    "chatPreview": {
      "triggerKeyword": "YOGA PASS",
      "incoming": "Hi! YOGA PASS",
      "botGreeting": "Welcome to Prana Yoga & Wellness Sanctuary! 🧘‍♀️ Choose your practice style or class pass:",
      "quickButtons": [
        "🌅 Morning Hatha Yoga (6:30 AM)",
        "🌙 Evening Sound Bath Meditation",
        "🌿 30-Day Unlimited All-Access Pass"
      ],
      "userSelection": "🌿 30-Day Unlimited All-Access Pass (Online & Studio)",
      "botDetailsPrompt": "Please enter your name and preferred start date:",
      "userDetails": "Meera Sen • Morning Batch (6:30 AM) • Starting Monday • Studio Mat Included",
      "cardTitle": "Sanctuary Pass #PY-1088 Summary",
      "cardDetails": "30-Day Unlimited Access • Morning 6:30 AM Batch • Prana Sanctuary Studio Indiranagar",
      "cardAction": "Pay ₹3,500 via UPI / Card",
      "confirmation": "✅ Sanctuary Pass #PY-1088 Active! Welcome orientation guide and digital pass sent to WhatsApp 🕉️"
    },
    "testimonial": {
      "quote": "Our weekend sound bath meditation sessions and Rishikesh retreats sell out in hours now. WhatsApp automation makes booking seamless for our yoga practitioners without any friction!",
      "author": "Aditi Rao",
      "role": "Founder & Master Yoga Teacher, Prana Yoga Sanctuary (Bengaluru)",
      "stat": "🧘‍♀️ 50% faster retreat sell-out times"
    },
    "faqs": [
      {
            "q": "Can students book trial classes and receive Zoom / Studio location links automatically?",
            "a": "Yes. When a new student registers for a trial session, Wapzio immediately issues their session confirmation, preparation checklist, and live studio Google Maps pin or Zoom link."
      },
      {
            "q": "How are monthly membership renewals and class pack credits managed on WhatsApp?",
            "a": "Wapzio tracks attendance and plan validity, sending automated renewal alerts 3 days before expiration with an instant payment link to keep retention high."
      },
      {
            "q": "Can students choose between different yoga styles and instructors?",
            "a": "Yes! The bot presents options for Hatha, Vinyasa, Yin Yoga, or Pranayama along with instructor bios and slot availability."
      },
      {
            "q": "Can we broadcast workshop announcements and wellness retreat signups?",
            "a": "Yes. Send high-converting WhatsApp broadcasts for upcoming weekend workshops, sound healing sessions, and wellness retreats with instant registration links."
      },
      {
            "q": "Does Wapzio charge any commissions on class fees or retreat bookings?",
            "a": "Zero commission. 100% of class fees, private session payments, and retreat bookings go directly into your clinic or studio account."
      }
]
  }
};
