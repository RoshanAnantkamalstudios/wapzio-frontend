import { PhoneSimulatorFlow } from "@/src/components/industry/WhatsAppPhoneSimulator";

export const INDUSTRY_PHONE_FLOWS: Record<string, PhoneSimulatorFlow> = {
  "bakers-cake-shops": {
    triggerKeyword: "Cake",
    businessName: "Sweet Crumbs Patisserie",
    businessAvatar: "🎂",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Cake",
        botMessage: {
          greeting: "Hello Rahul! 👋",
          text: "Apex Sweet Crumbs Patisserie\n\nHow can we help you today?\nSend Cake anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Order Fresh Cake", subtitle: "Choose flavor, weight & delivery date" },
            { id: "opt-2", title: "Custom Designer Cake", subtitle: "Photo & multi-tier brief inquiry" },
            { id: "opt-3", title: "Today's Special Pastries", subtitle: "Express 45-min delivery" },
            { id: "opt-4", title: "Track Existing Order", subtitle: "Check live baking & rider status" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Order Fresh Cake",
          text: "Which cake flavor would you like?\nSend Cake for the main menu",
          listButtonText: "Select flavor",
        },
        listModal: {
          title: "Select flavor",
          options: [
            { id: "flv-1", title: "Belgian Dark Truffle", subtitle: "Eggless • Rich 55% dark chocolate", price: "950" },
            { id: "flv-2", title: "Fresh Berry Gateau", subtitle: "Blueberries, strawberries & cream", price: "1,200" },
            { id: "flv-3", title: "Red Velvet Cream Cheese", subtitle: "Classic velvet crumb & frosting", price: "1,100" },
            { id: "flv-4", title: "Lotus Biscoff Cheesecake", subtitle: "Signature caramelized crunch", price: "1,450" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "Belgian Dark Truffle",
          text: "Please choose cake weight and size.\nSend Cake for the main menu",
          listButtonText: "Select weight",
        },
        listModal: {
          title: "Select weight",
          options: [
            { id: "wt-1", title: "0.5 kg (Serves 3-4)", subtitle: "Small gathering / celebration", price: "550" },
            { id: "wt-2", title: "1.0 kg (Serves 6-8)", subtitle: "Standard party size", price: "950" },
            { id: "wt-3", title: "1.5 kg (Serves 10-12)", subtitle: "Recommended • Free Delivery", price: "1,450" },
            { id: "wt-4", title: "2.0 kg (Serves 15+)", subtitle: "Large celebration / 2-tier option", price: "1,900" },
          ],
        },
      },
      {
        stepIndex: 3,
        botMessage: {
          greeting: "1.5 kg (Serves 10-12)",
          text: "Which delivery date suits you?\nSend Cake for the main menu",
          listButtonText: "Select date",
        },
        listModal: {
          title: "Select date",
          options: [
            { id: "dt-1", title: "Today, 28 Sep", subtitle: "Express Slot Available" },
            { id: "dt-2", title: "Tomorrow, 29 Sep", subtitle: "Baking fresh tomorrow morning" },
            { id: "dt-3", title: "Sat, 30 Sep", subtitle: "Weekend party delivery" },
            { id: "dt-4", title: "Sun, 01 Oct", subtitle: "Sunday morning slot" },
          ],
        },
      },
      {
        stepIndex: 4,
        botMessage: {
          greeting: "Sat, 30 Sep",
          text: "Please select your preferred delivery time slot.\nSend Cake for the main menu",
          listButtonText: "Select time",
        },
        listModal: {
          title: "Select time",
          options: [
            { id: "tm-1", title: "11:00 AM – 1:00 PM", subtitle: "Lunch delivery" },
            { id: "tm-2", title: "2:00 PM – 4:00 PM", subtitle: "Afternoon slot" },
            { id: "tm-3", title: "5:30 PM – 7:30 PM", subtitle: "Evening party slot • Recommended" },
            { id: "tm-4", title: "8:00 PM – 10:00 PM", subtitle: "Late evening slot" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Cake Order #BK-8842 Summary",
      subtitle: "Belgian Dark Truffle (Eggless • 1.5 kg)",
      details: [
        { label: "Item", value: "Belgian Dark Truffle (1.5 kg)" },
        { label: "Delivery Date", value: "Sat, 30 Sep (5:30 PM)" },
        { label: "Delivery Area", value: "Indiranagar (Free Delivery)" },
        { label: "Piping Message", value: '"Happy Birthday Rhea! 🎉"' },
      ],
      totalAmount: "₹1,450",
      actionButtonText: "Pay ₹1,450 via UPI / Card",
      confirmationText: "✅ Order #BK-8842 Confirmed! Payment of ₹1,450 received via UPI. Baking slot reserved & kitchen notified 👨‍🍳",
    },
  },

  "doctors-health-clinics": {
    triggerKeyword: "Appointment",
    businessName: "Apex Multi-Specialty Hospital",
    businessAvatar: "🩺",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Appointment",
        botMessage: {
          greeting: "Hello Rahul! 👋",
          text: "Apex Multi-Specialty Hospital\n\nHow can we help you today?\nSend Appointment anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Book Appointment", subtitle: "Choose a doctor, date and time" },
            { id: "opt-2", title: "Download Lab Reports", subtitle: "Blood test & scan results PDF" },
            { id: "opt-3", title: "Clinic Timings & Doctors", subtitle: "View OPD schedule by specialty" },
            { id: "opt-4", title: "Emergency Ambulance", subtitle: "Immediate 24/7 hotline dispatch" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Book Appointment",
          text: "Which department do you need?\nSend Appointment for the main menu",
          listButtonText: "Select department",
        },
        listModal: {
          title: "Select department",
          options: [
            { id: "dep-1", title: "General OPD", subtitle: "2 doctors available" },
            { id: "dep-2", title: "Cardiology", subtitle: "3 doctors available" },
            { id: "dep-3", title: "Pediatrics", subtitle: "2 doctors available" },
            { id: "dep-4", title: "Orthopedics", subtitle: "2 doctors available" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "General OPD",
          text: "Please choose a doctor.\nSend Appointment for the main menu",
          listButtonText: "Select doctor",
        },
        listModal: {
          title: "Select doctor",
          options: [
            { id: "doc-1", title: "Dr. Rajesh Kulkarni", subtitle: "MD • 14 yrs exp", price: "400" },
            { id: "doc-2", title: "Dr. Anjali Deshpande", subtitle: "MBBS • 8 yrs exp", price: "300" },
            { id: "doc-3", title: "Dr. Vikram Seth", subtitle: "MD (Medicine) • 18 yrs exp", price: "500" },
          ],
        },
      },
      {
        stepIndex: 3,
        botMessage: {
          greeting: "Dr. Rajesh Kulkarni",
          text: "Which day suits you?\nSend Appointment for the main menu",
          listButtonText: "Select date",
        },
        listModal: {
          title: "Select date",
          options: [
            { id: "dt-1", title: "Mon, 24 Aug", subtitle: "Today" },
            { id: "dt-2", title: "Tue, 25 Aug", subtitle: "Tomorrow" },
            { id: "dt-3", title: "Wed, 26 Aug", subtitle: "Slots available" },
            { id: "dt-4", title: "Sat, 29 Aug", subtitle: "Weekend OPD" },
          ],
        },
      },
      {
        stepIndex: 4,
        botMessage: {
          greeting: "Sat, 29 Aug",
          text: "Please choose your consultation time slot.\nSend Appointment for the main menu",
          listButtonText: "Select time",
        },
        listModal: {
          title: "Select time",
          options: [
            { id: "tm-1", title: "9:30 AM", subtitle: "Token #12" },
            { id: "tm-2", title: "10:00 AM", subtitle: "Token #13" },
            { id: "tm-3", title: "10:30 AM", subtitle: "Token #14 • Available" },
            { id: "tm-4", title: "4:00 PM", subtitle: "Evening OPD Token #22" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Appointment Token #14 Summary",
      subtitle: "Dr. Rajesh Kulkarni (General OPD)",
      details: [
        { label: "Doctor", value: "Dr. Rajesh Kulkarni (MD)" },
        { label: "Date & Time", value: "Sat, 29 Aug • 10:30 AM" },
        { label: "Location", value: "Room 3, Apex Hospital" },
        { label: "Patient", value: "Rahul Verma (Token #14)" },
      ],
      totalAmount: "₹400",
      actionButtonText: "Pay ₹400 Consultation Fee",
      confirmationText: "✅ Appointment Confirmed! Token #14 booked for Dr. Rajesh Kulkarni on Sat 29 Aug at 10:30 AM. Google Maps pin sent 🏥",
    },
  },

  "car-garages-mechanics": {
    triggerKeyword: "Service",
    businessName: "Apex Auto Care Hub",
    businessAvatar: "🚗",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Service",
        botMessage: {
          greeting: "Hello Rahul! 🚗",
          text: "Welcome to Apex Auto Care Hub\n\nHow can we assist with your car today?\nSend Service anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Periodic Car Servicing", subtitle: "10,000km / Comprehensive check" },
            { id: "opt-2", title: "Brake & Suspension Check", subtitle: "Inspection & pad replacements" },
            { id: "opt-3", title: "AC Gas & Cooling Service", subtitle: "AC disinfectant & cooling test" },
            { id: "opt-4", title: "Doorstep Battery Jumpstart", subtitle: "Emergency on-demand roadside" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Periodic Car Servicing",
          text: "Please choose your vehicle fuel and brand category.\nSend Service for the main menu",
          listButtonText: "Select brand",
        },
        listModal: {
          title: "Select brand",
          options: [
            { id: "br-1", title: "Hyundai / Kia", subtitle: "Creta, Venue, Seltos, i20" },
            { id: "br-2", title: "Maruti Suzuki", subtitle: "Swift, Baleno, Brezza, Ertiga" },
            { id: "br-3", title: "Tata / Mahindra", subtitle: "Nexon, Harrier, XUV700, Thar" },
            { id: "br-4", title: "Honda / Toyota", subtitle: "City, Elevate, Fortuner, Innova" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "Hyundai / Kia (Creta)",
          text: "Which service package do you need?\nSend Service for the main menu",
          listButtonText: "Select package",
        },
        listModal: {
          title: "Select package",
          options: [
            { id: "pkg-1", title: "Standard Service (Synthetic)", subtitle: "Engine oil, filters & 40-pt check", price: "2,999" },
            { id: "pkg-2", title: "Comprehensive Annual Service", subtitle: "Oil, coolant, brakes & detailing", price: "4,499" },
            { id: "pkg-3", title: "Deep Interior & Exterior Spa", subtitle: "Foam wash, ceramic & vacuum", price: "1,899" },
          ],
        },
      },
      {
        stepIndex: 3,
        botMessage: {
          greeting: "Standard Service (Synthetic)",
          text: "Select preferred service date.\nSend Service for the main menu",
          listButtonText: "Select date",
        },
        listModal: {
          title: "Select date",
          options: [
            { id: "dt-1", title: "Today (Express Self-Drop)", subtitle: "Bay available right now" },
            { id: "dt-2", title: "Tomorrow, Sat 29 Aug", subtitle: "Free Doorstep Pickup available" },
            { id: "dt-3", title: "Sun, 30 Aug", subtitle: "Weekend Bay Service" },
          ],
        },
      },
      {
        stepIndex: 4,
        botMessage: {
          greeting: "Tomorrow, Sat 29 Aug",
          text: "Select your doorstep pickup time slot.\nSend Service for the main menu",
          listButtonText: "Select slot",
        },
        listModal: {
          title: "Select slot",
          options: [
            { id: "sl-1", title: "9:00 AM – 10:30 AM", subtitle: "Morning pickup" },
            { id: "sl-2", title: "10:30 AM – 12:00 PM", subtitle: "Recommended slot" },
            { id: "sl-3", title: "2:00 PM – 3:30 PM", subtitle: "Afternoon pickup" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Job Card #APX-4109 Summary",
      subtitle: "Hyundai Creta Petrol • 10,000km Standard Service",
      details: [
        { label: "Vehicle", value: "Hyundai Creta Petrol (KA-03-MN-4421)" },
        { label: "Package", value: "Standard Service + 40-Pt Inspection" },
        { label: "Pickup Slot", value: "Sat 29 Aug (10:30 AM)" },
        { label: "Pickup Address", value: "Indiranagar (Free Doorstep Pickup)" },
      ],
      totalAmount: "₹2,999",
      actionButtonText: "Confirm & Pay ₹2,999",
      confirmationText: "✅ Booking #APX-4109 Confirmed! Driver assigned for doorstep pickup at 10:30 AM. Live photo job card enabled 🚗",
    },
  },

  "gym-fitness-centres": {
    triggerKeyword: "Gym",
    businessName: "IronPulse Fitness Club",
    businessAvatar: "💪",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Gym",
        botMessage: {
          greeting: "Hello Rahul! 💪",
          text: "Welcome to IronPulse Fitness Club\n\nHow can we help you reach your goals today?\nSend Gym anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Buy Gym Membership", subtitle: "1-Month, 3-Month & Annual Plans" },
            { id: "opt-2", title: "Claim Free 1-Day Trial", subtitle: "Instant WhatsApp QR Pass" },
            { id: "opt-3", title: "Book Group Class Slot", subtitle: "Zumba, Spin, HIIT & CrossFit" },
            { id: "opt-4", title: "Personal Trainer Rates", subtitle: "1-on-1 certified coaching" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Buy Gym Membership",
          text: "Choose your membership duration.\nSend Gym for the main menu",
          listButtonText: "Select duration",
        },
        listModal: {
          title: "Select duration",
          options: [
            { id: "dur-1", title: "12-Month Pro Plan", subtitle: "All-Access + Steam + 2 PT Sessions", price: "12,999" },
            { id: "dur-2", title: "6-Month Gold Plan", subtitle: "Gym + Cardio + Steam", price: "7,999" },
            { id: "dur-3", title: "3-Month Kickstart", subtitle: "Standard Gym & Cardio", price: "4,499" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "12-Month Pro Plan",
          text: "Please select your preferred workout batch.\nSend Gym for the main menu",
          listButtonText: "Select batch",
        },
        listModal: {
          title: "Select batch",
          options: [
            { id: "bt-1", title: "Early Bird Morning (6:00 AM – 8:00 AM)", subtitle: "Uncrowded & peaceful" },
            { id: "bt-2", title: "Prime Morning (8:00 AM – 10:30 AM)", subtitle: "Most popular morning slot" },
            { id: "bt-3", title: "Evening Peak (6:00 PM – 9:00 PM)", subtitle: "High energy after-work batch" },
            { id: "bt-4", title: "All-Day Flexi Access", subtitle: "Workout anytime 5:30 AM – 11 PM" },
          ],
        },
      },
      {
        stepIndex: 3,
        botMessage: {
          greeting: "All-Day Flexi Access",
          text: "When would you like your membership to start?\nSend Gym for the main menu",
          listButtonText: "Select start date",
        },
        listModal: {
          title: "Select start date",
          options: [
            { id: "st-1", title: "Starting Today", subtitle: "Instant QR gate pass active" },
            { id: "st-2", title: "Starting 1st of Next Month", subtitle: "Reserve advance rate" },
            { id: "st-3", title: "Custom Start Date", subtitle: "Choose within next 30 days" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Membership Pass #IP-9904 Summary",
      subtitle: "12-Month Pro All-Access Membership",
      details: [
        { label: "Plan", value: "12-Month Pro Plan (Gym + Steam + PT)" },
        { label: "Access", value: "All-Day Flexi (5:30 AM – 11:00 PM)" },
        { label: "Start Date", value: "1st of Next Month" },
        { label: "Inclusions", value: "Digital QR Pass + Free Locker" },
      ],
      totalAmount: "₹12,999",
      actionButtonText: "Pay ₹12,999 via UPI / EMI",
      confirmationText: "✅ Membership #IP-9904 Active! Digital QR Entry Pass generated & sent to your WhatsApp 🎟️",
    },
  },

  "handyman-services": {
    triggerKeyword: "Fix",
    businessName: "FixQuick Home Repairs",
    businessAvatar: "🛠️",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Fix",
        botMessage: {
          greeting: "Hello Rahul! 🛠️",
          text: "Welcome to FixQuick Home Repairs\n\nWhat repair service do you need today?\nSend Fix anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Plumbing & Pipe Leakage", subtitle: "Tap, toilet & pipe repairs" },
            { id: "opt-2", title: "Electrical & Appliances", subtitle: "Wiring, switchboard & lights" },
            { id: "opt-3", title: "Carpentry & Furniture", subtitle: "Door locks, hinges & repairs" },
            { id: "opt-4", title: "AC Repair & Servicing", subtitle: "Gas refill & deep clean" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Plumbing & Pipe Leakage",
          text: "Select the specific plumbing issue.\nSend Fix for the main menu",
          listButtonText: "Select issue",
        },
        listModal: {
          title: "Select issue",
          options: [
            { id: "iss-1", title: "Bathroom Pipe Burst / Leak", subtitle: "Urgent emergency fix", price: "249" },
            { id: "iss-2", title: "Kitchen Sink Blockage", subtitle: "Drain cleaning & sealing", price: "199" },
            { id: "iss-3", title: "New Tap / Shower Fitting", subtitle: "Installation & alignment", price: "149" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "Bathroom Pipe Burst / Leak",
          text: "When do you want the technician to arrive?\nSend Fix for the main menu",
          listButtonText: "Select arrival window",
        },
        listModal: {
          title: "Select arrival window",
          options: [
            { id: "ar-1", title: "Emergency / Within 45 mins", subtitle: "Nearest technician dispatch" },
            { id: "ar-2", title: "Today, 2:00 PM – 4:00 PM", subtitle: "Afternoon visit" },
            { id: "ar-3", title: "Today, 5:00 PM – 7:00 PM", subtitle: "Evening visit" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Service Request #HM-5512 Summary",
      subtitle: "Bathroom Pipe Leak Repair • Emergency Visit",
      details: [
        { label: "Service", value: "Emergency Plumbing Leak Fix" },
        { label: "Technician", value: "Manoj Kumar (Verified • 4.9★)" },
        { label: "Arrival Window", value: "Within 45 mins (ETA: 35 mins)" },
        { label: "Warranty", value: "30-Day Service Guarantee" },
      ],
      totalAmount: "₹249",
      actionButtonText: "Pay ₹249 Inspection Fee",
      confirmationText: "✅ Request #HM-5512 Confirmed! Technician Manoj is en route (ETA: 35 mins). Live tracking link sent 🔧",
    },
  },

  "pest-control-businesses": {
    triggerKeyword: "Pest",
    businessName: "ShieldPest Solutions",
    businessAvatar: "🛡️",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Pest",
        botMessage: {
          greeting: "Hello Rahul! 🛡️",
          text: "Welcome to ShieldPest Solutions\n\nWhat pest treatment does your property need?\nSend Pest anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Cockroach Control (Odorless)", subtitle: "Herbal gel + spray treatment" },
            { id: "opt-2", title: "Termite Drill & Fill Plan", subtitle: "5-Year warranty protection" },
            { id: "opt-3", title: "Bed Bug 2-Visit Treatment", subtitle: "Complete eradication guarantee" },
            { id: "opt-4", title: "Commercial Pest Audit", subtitle: "Restaurants, cafes & offices" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Cockroach Control (Odorless)",
          text: "Select your property size for an instant quotation.\nSend Pest for the main menu",
          listButtonText: "Select property size",
        },
        listModal: {
          title: "Select property size",
          options: [
            { id: "sz-1", title: "1 BHK Flat", subtitle: "Single Visit: ₹899 | 1-Yr AMC: ₹1,450", price: "1,450" },
            { id: "sz-2", title: "2 BHK Flat", subtitle: "Single Visit: ₹1,150 | 1-Yr AMC: ₹1,850", price: "1,850" },
            { id: "sz-3", title: "3 BHK Flat", subtitle: "Single Visit: ₹1,450 | 1-Yr AMC: ₹2,350", price: "2,350" },
            { id: "sz-4", title: "Independent Villa / Duplex", subtitle: "Comprehensive perimeter plan", price: "3,500" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "2 BHK Flat (1-Yr AMC)",
          text: "Choose preferred service date and time.\nSend Pest for the main menu",
          listButtonText: "Select slot",
        },
        listModal: {
          title: "Select slot",
          options: [
            { id: "sl-1", title: "Tomorrow, Sat 10:00 AM", subtitle: "Morning slot" },
            { id: "sl-2", title: "Tomorrow, Sat 3:00 PM", subtitle: "Afternoon slot" },
            { id: "sl-3", title: "Sun 11:00 AM", subtitle: "Sunday morning" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Pest Control Booking #SP-7734",
      subtitle: "2 BHK Herbal Cockroach Control (1-Yr AMC / 3 Visits)",
      details: [
        { label: "Treatment", value: "Herbal Cockroach Control (Odorless)" },
        { label: "Property", value: "2 BHK Flat (1,150 sq.ft)" },
        { label: "Plan", value: "1-Year AMC (3 Scheduled Visits)" },
        { label: "Safety", value: "100% Non-Toxic & Pet Safe" },
      ],
      totalAmount: "₹1,850",
      actionButtonText: "Pay ₹1,850 via UPI / Card",
      confirmationText: "✅ Booking #SP-7734 Confirmed! Service expert assigned for Sunday 10:00 AM. Pre-service safety checklist sent 🛡️",
    },
  },

  "restaurant-bars": {
    triggerKeyword: "Table",
    businessName: "The Olive Garden Bistro",
    businessAvatar: "🍽️",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Table",
        botMessage: {
          greeting: "Hello Rahul! 🍽️",
          text: "Welcome to The Olive Garden Bistro\n\nHow can we serve you today?\nSend Table anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Reserve a Table", subtitle: "Indoor, outdoor & rooftop seating" },
            { id: "opt-2", title: "Direct Food Delivery Menu", subtitle: "0% markup • Free delivery" },
            { id: "opt-3", title: "Weekend Brunch & Events", subtitle: "Live music & chef's specials" },
            { id: "opt-4", title: "Private Party Booking", subtitle: "Birthdays & corporate dinners" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Reserve a Table",
          text: "Choose seating area & guest count.\nSend Table for the main menu",
          listButtonText: "Select seating",
        },
        listModal: {
          title: "Select seating",
          options: [
            { id: "st-1", title: "Rooftop Candlelight (2-4 Pax)", subtitle: "City view • Romantic vibe" },
            { id: "st-2", title: "Indoor AC Dining (4-8 Pax)", subtitle: "Cozy family booths" },
            { id: "st-3", title: "Outdoor Garden Patio (4-12 Pax)", subtitle: "Lush greenery & live music" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "Rooftop Candlelight (4 Pax)",
          text: "Which dining time slot suits you?\nSend Table for the main menu",
          listButtonText: "Select time slot",
        },
        listModal: {
          title: "Select time slot",
          options: [
            { id: "tm-1", title: "Friday, 7:30 PM", subtitle: "Early dinner" },
            { id: "tm-2", title: "Friday, 8:30 PM", subtitle: "Prime dinner slot • Recommended" },
            { id: "tm-3", title: "Friday, 9:45 PM", subtitle: "Late evening cocktail dining" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Table Reservation #OG-8812",
      subtitle: "The Olive Garden Bistro • Table #R-12 (Rooftop)",
      details: [
        { label: "Seating", value: "Rooftop Candlelight (Table #R-12)" },
        { label: "Guests", value: "4 Persons" },
        { label: "Time Slot", value: "Friday, 8:30 PM" },
        { label: "Perks", value: "Welcome Drinks + Valet Parking" },
      ],
      totalAmount: "₹500",
      actionButtonText: "Pay ₹500 Table Advance",
      confirmationText: "✅ Table #R-12 Reserved! Confirmation code: OG-8812. Welcome drinks & valet parking reserved 🥂",
    },
  },

  "salon-owners": {
    triggerKeyword: "Salon",
    businessName: "GlamStudio Unisex Salon",
    businessAvatar: "✂️",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Salon",
        botMessage: {
          greeting: "Hello Rahul! ✂️",
          text: "Welcome to GlamStudio Unisex Salon\n\nWhat grooming or beauty service do you need today?\nSend Salon anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Hair Styling & Botox", subtitle: "Haircut, spa & keratin therapy" },
            { id: "opt-2", title: "Facial & Skin Glow Spa", subtitle: "Hydra facial, cleanup & peel" },
            { id: "opt-3", title: "Manicure & Pedicure", subtitle: "Nail art, gel polish & spa" },
            { id: "opt-4", title: "Bridal / Groom Packages", subtitle: "Full makeover consultation" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Hair Styling & Botox",
          text: "Choose your service package.\nSend Salon for the main menu",
          listButtonText: "Select service",
        },
        listModal: {
          title: "Select service",
          options: [
            { id: "srv-1", title: "Hair Botox + Stylist Cut", subtitle: "Deep nourishment & sleek finish", price: "2,400" },
            { id: "srv-2", title: "Keratin Smooth Treatment", subtitle: "Frizz-free 4 months guarantee", price: "3,200" },
            { id: "srv-3", title: "Senior Stylist Haircut + Beard", subtitle: "Hair wash, cut & style", price: "699" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "Hair Botox + Stylist Cut",
          text: "Select your preferred senior stylist.\nSend Salon for the main menu",
          listButtonText: "Select stylist",
        },
        listModal: {
          title: "Select stylist",
          options: [
            { id: "sty-1", title: "Senior Stylist Priya", subtitle: "Color & Botox specialist (8 yrs exp)" },
            { id: "sty-2", title: "Creative Director Rahul", subtitle: "Master cut & texture artist (12 yrs exp)" },
            { id: "sty-3", title: "Any Available Senior Stylist", subtitle: "Fastest appointment slot" },
          ],
        },
      },
      {
        stepIndex: 3,
        botMessage: {
          greeting: "Senior Stylist Priya",
          text: "Please select appointment date and time.\nSend Salon for the main menu",
          listButtonText: "Select slot",
        },
        listModal: {
          title: "Select slot",
          options: [
            { id: "sl-1", title: "Saturday, 11:30 AM", subtitle: "Morning slot" },
            { id: "sl-2", title: "Saturday, 3:00 PM", subtitle: "Afternoon slot • Recommended" },
            { id: "sl-3", title: "Saturday, 6:00 PM", subtitle: "Evening slot" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Appointment #GS-3310 Summary",
      subtitle: "Hair Botox Treatment + Stylist Haircut",
      details: [
        { label: "Service", value: "Hair Botox + Senior Stylist Cut" },
        { label: "Stylist", value: "Priya (Senior Stylist)" },
        { label: "Slot", value: "Saturday, 3:00 PM (90 mins)" },
        { label: "Location", value: "GlamStudio Indiranagar" },
      ],
      totalAmount: "₹2,400",
      actionButtonText: "Pay ₹2,400 via UPI / Card",
      confirmationText: "✅ Appointment #GS-3310 Confirmed! Stylist Priya has reserved your 3:00 PM Saturday chair. See you soon ✨",
    },
  },

  "tours-and-travels": {
    triggerKeyword: "Trip",
    businessName: "Wanderlust Holidays",
    businessAvatar: "✈️",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Trip",
        botMessage: {
          greeting: "Hello Rahul! ✈️",
          text: "Welcome to Wanderlust Holidays\n\nWhere would you love to travel?\nSend Trip anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Explore Holiday Packages", subtitle: "Bali, Dubai, Europe, Kashmir, Maldives" },
            { id: "opt-2", title: "Customized Honeymoon Itinerary", subtitle: "Private pool villas & romantic setups" },
            { id: "opt-3", title: "Visa Assistance & Checklist", subtitle: "Direct document upload & processing" },
            { id: "opt-4", title: "Flight & Hotel Bookings", subtitle: "Instant wholesale fare quotes" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Explore Holiday Packages",
          text: "Choose your dream destination.\nSend Trip for the main menu",
          listButtonText: "Select destination",
        },
        listModal: {
          title: "Select destination",
          options: [
            { id: "dst-1", title: "Bali 5D/4N Couple Getaway", subtitle: "Private Pool Villa + Flights + Visa", price: "55,000/person" },
            { id: "dst-2", title: "Dubai Luxury 5D/4N", subtitle: "Burj Khalifa + Desert Safari + Dhow", price: "48,000/person" },
            { id: "dst-3", title: "Kashmir Valley 6D/5N", subtitle: "Houseboat, Gulmarg & Pahalgam", price: "28,500/person" },
            { id: "dst-4", title: "Maldives All-Inclusive 4D/3N", subtitle: "Water Villa + Speedboat transfers", price: "72,000/person" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "Bali 5D/4N Couple Getaway",
          text: "Choose your travel month.\nSend Trip for the main menu",
          listButtonText: "Select month",
        },
        listModal: {
          title: "Select month",
          options: [
            { id: "mn-1", title: "October 2026", subtitle: "Best tropical weather" },
            { id: "mn-2", title: "November 2026", subtitle: "Diwali holiday departure" },
            { id: "mn-3", title: "December 2026", subtitle: "Christmas / New Year party" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Bali Package #WL-6204 Summary",
      subtitle: "5D/4N Luxury Pool Villa + Flights & Visa",
      details: [
        { label: "Destination", value: "Bali, Indonesia (5D/4N)" },
        { label: "Hotel", value: "Private Pool Villa, Seminyak" },
        { label: "Travelers", value: "2 Adults (Flights & Visa Included)" },
        { label: "Inclusions", value: "Nusa Penida Tour + Floating Breakfast" },
      ],
      totalAmount: "₹15,000 Token",
      actionButtonText: "Pay ₹15,000 Advance Token",
      confirmationText: "✅ Booking #WL-6204 Confirmed! Detailed PDF Itinerary & Flight Vouchers sent to your WhatsApp 🌴",
    },
  },

  "yoga-wellness": {
    triggerKeyword: "Yoga",
    businessName: "Prana Yoga Sanctuary",
    businessAvatar: "🧘‍♀️",
    verifiedBadge: true,
    steps: [
      {
        stepIndex: 0,
        triggerKeyword: "Yoga",
        botMessage: {
          greeting: "Hello Rahul! 🧘‍♀️",
          text: "Welcome to Prana Yoga Sanctuary\n\nHow can we support your wellness journey today?\nSend Yoga anytime to return to this menu",
          listButtonText: "Select an option",
        },
        listModal: {
          title: "Select an option",
          options: [
            { id: "opt-1", title: "Studio Class Passes", subtitle: "Monthly unlimited & 10-class drop-in" },
            { id: "opt-2", title: "Free Trial Class Pass", subtitle: "Reserve your first studio mat" },
            { id: "opt-3", title: "Weekend Sound Bath Meditation", subtitle: "Tibetan singing bowl therapy" },
            { id: "opt-4", title: "Rishikesh Wellness Retreat", subtitle: "4-Day holistic yoga immersion" },
          ],
        },
      },
      {
        stepIndex: 1,
        botMessage: {
          greeting: "Studio Class Passes",
          text: "Choose your practice pass.\nSend Yoga for the main menu",
          listButtonText: "Select pass",
        },
        listModal: {
          title: "Select pass",
          options: [
            { id: "ps-1", title: "30-Day Unlimited All-Access", subtitle: "Studio + Zoom classes + Mat included", price: "3,500" },
            { id: "ps-2", title: "10-Class Flexible Drop-In", subtitle: "Valid for 60 days", price: "2,400" },
            { id: "ps-3", title: "3-Month Transformation Pass", subtitle: "Includes 2 Diet consultations", price: "8,999" },
          ],
        },
      },
      {
        stepIndex: 2,
        botMessage: {
          greeting: "30-Day Unlimited All-Access",
          text: "Choose your preferred batch timing.\nSend Yoga for the main menu",
          listButtonText: "Select batch",
        },
        listModal: {
          title: "Select batch",
          options: [
            { id: "bt-1", title: "Sunrise Hatha Yoga (6:30 AM – 7:30 AM)", subtitle: "Energizing morning practice" },
            { id: "bt-2", title: "Vinyasa Flow (8:00 AM – 9:00 AM)", subtitle: "Strength & mobility flow" },
            { id: "bt-3", title: "Sunset Yin & Pranayama (6:30 PM – 7:30 PM)", subtitle: "Deep relaxation & breathwork" },
          ],
        },
      },
    ],
    finalSummary: {
      title: "Sanctuary Pass #PY-1088 Summary",
      subtitle: "30-Day Unlimited All-Access Pass",
      details: [
        { label: "Pass Type", value: "30-Day Unlimited All-Access" },
        { label: "Batch", value: "Sunrise Hatha Yoga (6:30 AM)" },
        { label: "Location", value: "Prana Sanctuary Studio (Indiranagar)" },
        { label: "Inclusions", value: "Studio Mat + Herbal Tea" },
      ],
      totalAmount: "₹3,500",
      actionButtonText: "Pay ₹3,500 via UPI / Card",
      confirmationText: "✅ Sanctuary Pass #PY-1088 Active! Welcome orientation guide and digital pass sent to WhatsApp 🕉️",
    },
  },
};
