import { BadgeCheck, CreditCard, MessageCircleQuestionMark, Phone, Rocket, ShieldCheck } from "lucide-react";

import { COMMERCE_CONNECT_CATEGORY } from "./help_center/commerce-connect";
import { COMMERCE_MESSAGES_CATEGORY } from "./help_center/commerce-messages";
import type { HelpArticle, HelpArticleSection, HelpBlock, HelpCategory, HelpStep } from "./help_center/types";

// The content model moved to ./help_center/types so the Commerce guides can import
// it without importing this file back. Re-exported because the components, the
// sitemap and the route layouts all import these names from here.
export type { HelpArticle, HelpArticleSection, HelpBlock, HelpCategory, HelpStep };

/** Everything about the platform itself: onboarding, the API, verification, billing. */
const PLATFORM_CATEGORIES: HelpCategory[] = [
  {
    slug: "quick-start-onboarding",
    title: "Quick-start & Onboarding",
    description: "Everything you need to get started with Wapzio for your business.",
    metaDescription:
      "Set up your free Wapzio account, connect a WhatsApp number and send your first message. Step-by-step onboarding for new businesses.",
    icon: Rocket,
    articles: [
      {
        slug: "create-free-wapzio-account",
        title: "How to create a FREE Wapzio Account?",
        summary: "The first step to get started with your WhatsApp engagement journey via Wapzio is creating a free account.",
        sections: [
          {
            body: [
              "The first step to get started with your WhatsApp Engagement Journey via Wapzio is by creating a FREE Wapzio Account.",
              "Follow the below steps to easily create a Wapzio Account:",
            ],
          },
          {
            heading: "1. Signup on Wapzio App",
            body: [
              "Go to the Wapzio Signup Page.",
              "You can sign up with your Google account or, if you use a different business email, fill in the form.",
            ],
          },
          {
            heading: "2. Enter OTP (for Form signup only)",
            body: ["If you signed up by filling out the form, you'll receive an OTP on your registered mobile number. Enter it & press 'Submit' to proceed."],
          },
          {
            heading: "3. Add Personal & Company Details",
            body: [
              "Enter important business details like Company Name, size, industry, billing currency & timezone so that we can customize your experience.",
              "Once done, click on the \"Complete Sign Up\" button to proceed ahead.",
            ],
          },
          {
            heading: "4. You've now activated the 7 Days FREE Demo",
            body: [
              "You've now entered your 7 Days FREE Demo, which includes:",
              "• WhatsApp Chat Management - Manage all your customer conversations from one centralized dashboard for faster and more efficient communication.",
              "• Broadcast Campaigns - Send promotional messages, offers, and important updates to multiple customers in just a few clicks.",
              "• Quick Replies - Save frequently used responses to answer customer queries instantly and improve response time.",
              "• Media Library - Store and organize images, documents, and other media for quick access during conversations.",
              "• Instagram Integration & Facebook Integration - Connect your Instagram and Facebook accounts to manage messages, comments, and customer interactions from one platform.",
              "• Click to WhatsApp Ads - Convert ad clicks into real-time WhatsApp conversations to generate more leads and increase sales.",
              "• Post, Story & Reels Automation - Schedule and automatically publish your social media content, ensuring consistent engagement without manual effort.",
              "• Shopify Integration - Sync your Shopify store with Wapzio to manage products and customer interactions seamlessly.",
              "• Contacts & Audience Management - Organize, segment, and manage your customer database for targeted communication and better engagement.",
              "• Smart Automation - Automate repetitive tasks, customer responses, and workflows to save time and increase productivity.",
              "• Team Management - Collaborate with your team by assigning conversations and managing user access efficiently.",
              "• Easy Setup & Integrations - Get started quickly with a simple setup process and seamless integrations across platforms.",
              "• Analytics & Message Logs - Monitor campaign performance, message history, and customer engagement with detailed reports.",
            ],
          },
        ],
      },
      {
        slug: "apply-whatsapp-business-api",
        title: "How to apply for WhatsApp Business API?",
        summary: "The pre-requisites and step-by-step process to apply for a WhatsApp Business API account with Wapzio.",
        sections: [
          {
            body: [
              "You need a WhatsApp Business API account to get access to WhatsApp Broadcasting & all other Wapzio features. That's why you must apply for the WhatsApp Business API.",
              "Following are the pre-requisites you must match in order to apply:",
            ],
          },
          {
            heading: "A Business Website",
            body: ["A Business Website is a must to get access to the WhatsApp Business API."],
          },
          {
            heading: "A Fresh Phone Number",
            body: [
              "You need an active phone number that isn't currently registered with any WhatsApp account.",
              "You can use an old phone number too, but you'll have to permanently delete the WhatsApp App/Account active on it.",
            ],
          },
          {
            heading: "1. Signup on Wapzio app",
            body: ["To get started with the 7 Days FREE Demo, go to the Wapzio app and sign up for the free plan."],
          },
          {
            heading: "2. Fill in your details and click \"Complete Signup\"",
            body: ["Complete the signup form with your business details."],
          },
          {
            heading: "3. Your 7 Days FREE Demo is LIVE",
            body: ["Your Wapzio 7 Days FREE Demo is now live, with access to the WhatsApp Business API and ad credits."],
          },
          {
            heading: "4. Click 'Continue with Facebook'",
            body: [
              "Click on the \"Continue with Facebook\" button to start the application process for WhatsApp Business API procurement.",
              "Make sure you have admin access to the Facebook Business Manager account to continue with the application.",
              "Note: Make sure to get your Facebook Business Manager account verified to get complete access to WhatsApp Business API. You can get it verified simultaneously while applying, or even after procuring the API.",
            ],
          },
          {
            heading: "5. Click 'Continue'",
            body: ["Clicking the button redirects you to the Meta window, where you can apply for the WhatsApp Business API."],
          },
          {
            heading: "6. Tap Get Started",
            body: ["On the next screen, read the permissions shared & click 'Get Started' to connect your Facebook account with Wapzio."],
          },
          {
            heading: "7. Select your Facebook Business Manager Account",
            body: ["Select the Facebook Business Manager Account you wish to associate with your WhatsApp Business API account, then click 'Continue'."],
          },
          {
            heading: "8-9. Create Business Profile & Add Address Details",
            body: [
              "WhatsApp Business account name: Pick a name related to your business (this is just the internal Business Manager name, not your public display name).",
              "WhatsApp Business Display name: Select a unique display name that will show across your WhatsApp business profile.",
              "Select the Business category: Choose the industry most relevant to your business.",
            ],
          },
          {
            heading: "10. Add a new or existing WhatsApp Business API number",
            body: [
              "Select \"Add a new or existing number\" and enter the phone number you need for the WhatsApp Business API. Make sure it can receive an SMS or voice code for verification.",
              "If the number is already active on the WhatsApp Business app, you'll need to permanently delete it from there first.",
              "After adding your number, press 'Send Code'.",
              "Note: As soon as you delete your number, its groups and statuses disappear. Once you submit the OTP, your WhatsApp Business API goes live, and the phone number and display name approval status will show here. If pending, it's usually approved within 3 to 4 hours.",
            ],
          },
          {
            heading: "11. Your application is now under review",
            body: [
              "Congratulations! If you see the review screen, you've successfully applied for WhatsApp Business API.",
              "Most reviews are completed instantly (within 10 minutes) — only the Display Name can take up to 3-4 hours to get approved.",
              "The change will show in the Wapzio Platform, where the WhatsApp Business API status will now show LIVE.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "whatsapp-business-api",
    title: "WhatsApp Business API",
    description: "Covers everything you need to know about the WhatsApp Business API.",
    metaDescription:
      "How the WhatsApp Business API works, what it costs, and how it differs from the free Business App — explained for businesses evaluating it.",
    icon: Phone,
    articles: [
      {
        slug: "what-is-whatsapp-business-api",
        title: "What is WhatsApp Business API?",
        summary: "An overview of what the WhatsApp Business API is and why a platform like Wapzio is needed to use it.",
        sections: [
          {
            body: [
              "Facebook launched the WhatsApp Business API in August 2018 with a vision for organisations to scale their business and reach out to users in a much better manner on WhatsApp itself.",
              "The WhatsApp Business API allows businesses to:",
              "• Implement WhatsApp chatbots and automate responses.",
              "• Send WhatsApp broadcasts to unlimited users in one go.",
              "• Send automated notifications like payment reminders, delivery updates, etc. via your own systems/CRM.",
              "• Avail a Verified WhatsApp Green Tick on your business account.",
              "• Manage multiple human-agent chats on the same WhatsApp mobile number.",
              "But it is just an API — businesses have to develop their own dashboard for Live Chat, Chatbot and Broadcasting messages once they get access to the official WhatsApp Business API.",
              "Hence, we developed the Wapzio platform, which fulfills all these requirements along with a lot more features like an in-built WhatsApp CRM, Smart Campaign Manager & API-based Campaigns.",
            ],
          },
          {
            heading: "How much time does it take to get the WhatsApp Business API approved?",
            body: [
              "Getting access to the API is a process via an application that Facebook reviews.",
              "You can now directly access the WhatsApp Business API from Facebook via the WhatsApp Cloud API. But you'd ultimately still need a platform like Wapzio to make use of it.",
              "Wapzio is a Meta Business Partner helping you procure the API within 10 minutes for FREE, as well as providing you with the platform to use it.",
            ],
          },
          {
            heading: "Can I use my WhatsApp Business API account on the phone?",
            body: [
              "Yes, the dashboard provided by Wapzio is compatible with both laptops and mobile devices, so you can manage your account on the go.",
            ],
          },
          {
            heading: "Can a business have access to multiple WhatsApp Business APIs?",
            body: [
              "Yes, a business can procure multiple WhatsApp Business APIs for different departments, such as Finance, Sales, Customer Support, or Procurement. Note that each of these APIs must be procured on a different mobile number.",
            ],
          },
          {
            heading: "How to make the transition from WhatsApp App to WhatsApp Business API and vice versa?",
            body: [
              "Any phone number can be upgraded to WhatsApp Business API, provided the number isn't active on any of the WhatsApp Apps. If a number is registered on the WhatsApp App and you need the API on the same number, the WhatsApp Account must be deleted first.",
              "Note: If you don't wish to use WhatsApp Business API, you can downgrade the number & restore it back to the WhatsApp Apps.",
              "Here's how to delete your WhatsApp Business App before applying for the API:",
              "1. Open WhatsApp.",
              "2. Tap More Options (three dots) > Settings > Account > Delete My Account.",
              "3. Enter your phone number in full international format and tap DELETE MY ACCOUNT.",
              "4. Select a reason for deleting your account from the dropdown.",
              "5. Tap DELETE MY ACCOUNT.",
            ],
          },
        ],
      },
      {
        slug: "whatsapp-app-vs-api",
        title: "WhatsApp Business App vs WhatsApp Business API",
        summary: "A comparison to help you decide which is right for your business — the free app or the API.",
        sections: [
          {
            body: [
              "WhatsApp Business can be used based on your own requirements — commercial, marketing, or support — but choosing the right one plays a major role.",
              "The first and foremost difference is based on whether your business is small or large. Features and capabilities for each will differ significantly, along with the number of customers, employees, and service type.",
            ],
          },
          {
            heading: "WhatsApp Business App",
            body: [
              "Built for all small business owners — free to download and use. It makes it easy to personally connect with customers, highlight products and services, and answer questions throughout the shopping experience.",
              "With a WhatsApp Business account created via the Business App, you can:",
              "• Send a broadcast to 256 people.",
              "• Set up auto-replies for welcome & away messages.",
              "• Share documents, location, etc.",
              "• Operate the account on 5 devices (1 mobile + 4 PCs).",
              "Example: A small-scale bakery or cake shop creates a WhatsApp Business Account using the Business App to reach more customers — enabling a business profile with key details, a product catalogue, Quick Replies for common queries, Labels for organizing chats, and Away/Greeting messages.",
            ],
          },
          {
            heading: "WhatsApp Business API",
            body: [
              "Designed for medium to large businesses, enabling them to communicate with customers across the globe in a simple, secure, and reliable manner.",
              "• Allows creation of a business profile with essential details such as address, description, email, and website.",
              "• Enables sending broadcast messages to a wide audience without limitations, while also supporting customer queries and service.",
              "• Ideal for larger businesses handling a high volume of messages — beyond the capacity of the WhatsApp Business App.",
              "• Supports integration with WhatsApp Business Solutions or CRMs for enhanced automation and workflow management.",
              "In summary, the key difference is that the Business API requires WhatsApp's approval before it can be activated — you need to apply and get Meta's approval before using it.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "requirements-to-apply",
    title: "Requirements to Apply for WhatsApp Business API",
    description: "Prerequisites, application steps, and restricted categories for the WhatsApp Business API.",
    metaDescription:
      "What you need before applying for the WhatsApp Business API: eligibility, documents, application steps and the business categories Meta restricts.",
    icon: ShieldCheck,
    articles: [
      {
        slug: "prerequisites-whatsapp-business-api",
        title: "What are the prerequisites to apply for WhatsApp Business API?",
        summary: "The 3 core requirements needed — beyond business registration — before you can apply.",
        sections: [
          {
            body: [
              "There are mainly 3 requirements to apply for the WhatsApp Business API, apart from business registration:",
              "1. A Business Website with all your business details. Note: ensure your business' legal name is in the footer of your website.",
              "2. A fresh phone number on which the WhatsApp Business API will be procured. \"Fresh\" means the number shouldn't be registered on any WhatsApp App at the moment.",
              "3. A legal document of your business (GST/MSME/Incorporation).",
            ],
          },
          {
            heading: "How to apply for WhatsApp Business API?",
            body: [
              "There is an application form for the WhatsApp Business API that you fill in on behalf of the company. This includes basic business details and some specific entries related to the API.",
              "Check out the complete guide on how to apply for WhatsApp Business API with Wapzio.",
            ],
          },
          {
            heading: "Are there any restrictions on some companies from applying for the WhatsApp Business API?",
            body: [
              "Yes, some companies are restricted from procuring the WhatsApp Business API — essentially those dealing in illegal products & services, unsafe/indigestible supplements, alcohol, etc.",
              "Check the complete document in the WhatsApp Legal Commerce Policy for details.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "phone-number-rules",
    title: "Phone Number Rules for WhatsApp Business API",
    description: "What numbers are eligible, restrictions, and how registration works.",
    metaDescription:
      "Which phone numbers qualify for the WhatsApp Business API, how registration and migration work, and the restrictions Meta places on each number.",
    icon: MessageCircleQuestionMark,
    articles: [
      {
        slug: "phone-number-rules-faqs",
        title: "Phone number rules to apply for WhatsApp Business API",
        summary: "International numbers, changing numbers, toll-free numbers, and other common phone number questions.",
        sections: [
          {
            heading: "Are international phone numbers accepted for WhatsApp Business API?",
            body: [
              "Yes. You can register a phone number from any country, provided WhatsApp Business API services are supported for that country.",
              "However, Wapzio cannot onboard or provide WhatsApp Business API services for phone numbers registered in: Crimea (+7978), Cuba (+53), Iran (+98), North Korea (+850), and Syria (+963), as these regions are restricted under WhatsApp's policies.",
              "Additionally, WhatsApp users with phone numbers from these countries cannot send or receive messages from businesses using the WhatsApp Business API.",
              "These restrictions are based on the WhatsApp phone number's country code, not the user's current physical location.",
            ],
          },
          {
            heading: "Can I change the phone number anytime for my WhatsApp Business API?",
            body: [
              "No. After a phone number has been registered with the WhatsApp Business API, it cannot be replaced or modified. If you wish to use a different phone number, a new WhatsApp Business API registration will be required.",
            ],
          },
          {
            heading: "Can I register the WhatsApp Business API number on the WhatsApp Apps?",
            body: [
              "No. A phone number already registered with the WhatsApp Business API cannot be used with the WhatsApp or WhatsApp Business mobile app.",
              "If you want to register an existing WhatsApp or WhatsApp Business app number for the WhatsApp Business API, you must first permanently delete the WhatsApp account associated with that number — simply uninstalling the app is not enough.",
              "Here's how to delete your WhatsApp Business App before applying for the API:",
              "1. Open WhatsApp.",
              "2. Tap More Options (three dots) > Settings > Account > Delete My Account.",
              "3. Enter your phone number in full international format and tap DELETE MY ACCOUNT.",
              "4. Select a reason for deleting your account from the dropdown.",
              "5. Tap DELETE MY ACCOUNT.",
            ],
          },
          {
            heading: "Can the API number be used for normal functionalities?",
            body: [
              "Yes. The phone number can continue to be used for regular activities such as making and receiving calls, as well as sending and receiving SMS messages. The only restriction is that it cannot be registered or used with the WhatsApp or WhatsApp Business mobile app while associated with the WhatsApp Business API.",
            ],
          },
          {
            heading: "Can I use multiple WhatsApp Business API clients on a single phone number?",
            body: [
              "No. A single phone number can be linked to only one WhatsApp Business API account at a time. If a company requires multiple accounts for different teams or departments — Sales, Finance, Procurement, Customer Support — each account must be registered with a separate phone number.",
            ],
          },
          {
            heading: "Can 1-800 and toll-free numbers be used for WhatsApp Business API?",
            body: [
              "Phone numbers connected to an Interactive Voice Response (IVR) system may not be able to receive the WhatsApp Business API registration call directly, as the automated system cannot process the verification flow.",
              "To complete registration, WhatsApp can provide one or two phone numbers from which the verification call will originate. These can be added to your allow list or call routing configuration, enabling the call to be forwarded to a designated employee or voicemail where the verification code can be received and recorded.",
              "If creating an exception in your IVR tree is possible, add the phone number to your WhatsApp business account and open a Direct Support ticket asking for the registration call phone numbers, stating the phone number you are trying to register.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "pricing-billing",
    title: "Pricing & Billing",
    description: "Solutions to common billing questions and plan details.",
    metaDescription:
      "Wapzio plan pricing, WhatsApp conversation charges, how Meta bills per conversation category, and answers to common invoicing questions.",
    icon: CreditCard,
    articles: [
      {
        slug: "free-plan-inclusions",
        title: "What's included in the 7 Days FREE Demo?",
        summary: "A breakdown of everything included when you sign up for Wapzio's 7 Days FREE Demo.",
        sections: [
          {
            body: [
              "With the 7 Days FREE Demo, you get access to:",
              "• WhatsApp Chat Management - Manage all your customer conversations from one centralized dashboard for faster and more efficient communication.",
              "• Broadcast Campaigns - Send promotional messages, offers, and important updates to multiple customers in just a few clicks.",
              "• Quick Replies - Save frequently used responses to answer customer queries instantly and improve response time.",
              "• Media Library - Store and organize images, documents, and other media for quick access during conversations.",
              "• Instagram Integration & Facebook Integration - Connect your Instagram and Facebook accounts to manage messages, comments, and customer interactions from one platform.",
              "• Click to WhatsApp Ads - Convert ad clicks into real-time WhatsApp conversations to generate more leads and increase sales.",
              "• Post, Story & Reels Automation - Schedule and automatically publish your social media content, ensuring consistent engagement without manual effort.",
              "• Shopify Integration - Sync your Shopify store with Wapzio to manage products and customer interactions seamlessly.",
              "• Contacts & Audience Management - Organize, segment, and manage your customer database for targeted communication and better engagement.",
              "• Smart Automation - Automate repetitive tasks, customer responses, and workflows to save time and increase productivity.",
              "• Team Management - Collaborate with your team by assigning conversations and managing user access efficiently.",
              "• Easy Setup & Integrations - Get started quickly with a simple setup process and seamless integrations across platforms.",
              "• Analytics & Message Logs - Monitor campaign performance, message history, and customer engagement with detailed reports.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "facebook-business-manager",
    title: "Facebook Business Manager Verification",
    description: "Create and verify your Facebook Business Manager account for full WhatsApp Business API access.",
    metaDescription:
      "Create a Facebook Business Manager account, complete Meta business verification, and unlock full WhatsApp Business API messaging limits.",
    icon: BadgeCheck,
    articles: [
      {
        slug: "create-facebook-business-manager-account",
        title: "How to create a Facebook Business Manager Account?",
        summary: "Step-by-step guide to setting up a Facebook Business Manager account before applying for the WhatsApp Business API.",
        sections: [
          {
            image: "/assets/help_center/facebook_business_manager/hero-banner.png",
            imageAlt: "Facebook Business Manager Verification",
            body: [
              "If you're looking to apply for WhatsApp Business API, then need an approved Facebook Business Manager account.",
              "This is important because, without an approved Facebook Business Manager account, you can't get complete access to WhatsApp Business API. You'll only be able to send messages to 250 users in one go.",
              "Meanwhile, with an approved Facebook Business Manager account, you can message Unlimited users in one go by upgrading your Broadcast tier.",
              "For all this, you need to first have a Facebook Business Manager account.",
              "In this tutorial, we'll tell you how to create a Facebook Business Manager account.",
              "So, let's get started.",
            ],
          },
          {
            heading: "Steps to create a Facebook Business Manager account?",
            body: [
              "1. Go to the Facebook Business signup page",
              "To create a Facebook Business manager, follow this link - business.facebook.com/create",
            ],
            image: "/assets/help_center/facebook_business_manager/create-01-signup-page.png",
            imageAlt: "Go to the Facebook Business signup page",
          },
          {
            heading: "2. Click 'Log in with Facebook'",
            body: ["Next, you'll need to login to your Facebook account. Click the button Log in with Facebook to proceed ahead."],
            image: "/assets/help_center/facebook_business_manager/create-02-login-facebook.png",
            imageAlt: "Click Log in with Facebook",
          },
          {
            heading: "3. Log in to your Facebook account",
            body: ["Enter your Facebook login credentials to log in. Make sure to log in with the account on which you wish to create your Facebook Business manager account."],
            image: "/assets/help_center/facebook_business_manager/create-03-facebook-credentials.png",
            imageAlt: "Log in to your Facebook account",
          },
          {
            heading: "4. Create a Facebook Business account",
            body: ["Next, click Create an account to create your Facebook Business manager account."],
            image: "/assets/help_center/facebook_business_manager/create-04-create-account.png",
            imageAlt: "Create a Facebook Business account",
          },
          {
            heading: "5. Add your Business details & press Submit",
            body: ["Now, add your Business name, your own name & your business email ID on which you wish to receive future communications from Meta."],
            image: "/assets/help_center/facebook_business_manager/create-05-business-details.png",
            imageAlt: "Add your Business details & press Submit",
          },
          {
            heading: "6. Confirm your email address",
            body: ["On clicking submit, you'll receive a mail on your registered email ID. Verify your email address by clicking Confirm Now."],
            image: "/assets/help_center/facebook_business_manager/create-06-confirm-email.png",
            imageAlt: "Confirm your email address",
          },
          {
            heading: "7. Go to Business Settings",
            body: [
              "Your Facebook Business Manager account has been created successfully. 🎉",
              "You can now go to Business settings & start the process to get your Facebook Business Manager Verified.",
            ],
            image: "/assets/help_center/facebook_business_manager/create-07-business-settings.png",
            imageAlt: "Go to Business Settings",
          },
        ],
      },
      {
        slug: "verify-facebook-business-manager-account",
        title: "How to get your Facebook Business Manager account verified?",
        summary: "The legal documents you need and the full step-by-step verification process, required for complete WhatsApp Business API access.",
        sections: [
          {
            body: [
              "After creating your Facebook Business Manager account, you need to get it verified to get complete access to WhatsApp Business API.",
              "We've multiple resources that will help you get your Facebook Business Manager verified.",
            ],
          },
          {
            heading: "Getting your Facebook Business Manager Account Verified",
            body: [
              "The next step to successfully getting started with Wapzio is to apply for Facebook Business Manager Verification.",
              "Facebook Business Manager Verification allows Facebook to determine whether the account belongs to a legitimate business or an organization.",
              "This step is important as without a verified Facebook Business Manager, you can't have complete access to WhatsApp Business API.",
              "You can apply for Facebook Business Manager Account verification simultaneously while applying for WhatsApp Business API.",
            ],
          },
          {
            heading: "Legal documents you need to apply for Facebook Business Manager verification",
            body: [
              "• Legal details of your business (business name, address, contact info).",
              "• A legal document containing the Legal Name of the Business and Legal Address, preferably a GST or Bank Account Statement.",
              "• A working website. The website must mention at its footer the exact Legal Business Name (as cited in the documents).",
              "• Proof of access to the business such as an official Business email (email with the same domain of your website).",
              "Note: Please note that the image of your document must be clear, in colour and shows the whole document.",
              "Once you have these docs ready, go ahead & apply for Facebook Business Manager verification by following the steps mentioned below:",
            ],
          },
          {
            heading: "1. Go to Facebook Business Manager",
            body: [
              "Click here to redirect to the Facebook Business Manager Page.",
              "This will open a new tab on your Facebook Business Account.",
            ],
          },
          {
            heading: "2. Choose a Facebook Business Manager Account",
            body: ["If you already have a business manager account, choose the account on which you want to get your WhatsApp Business API. If you do not have a Facebook Business Manager account, you can create one by clicking here."],
            image: "/assets/help_center/facebook_business_manager/verify-02-choose-account.png",
            imageAlt: "Choose a Facebook Business Manager Account",
          },
          {
            body: ["Note: If you have just one Facebook Business Manager Account, your business setting will open automatically."],
          },
          {
            heading: "3. Create a Facebook Business Manager Account (if not already created)",
            body: ["If you already have a Facebook business account, select it. If you don't, you can create one by clicking here."],
            image: "/assets/help_center/facebook_business_manager/verify-03-create-account.png",
            imageAlt: "Create a Facebook Business Manager Account",
          },
          {
            heading: "4. Go to Security Center",
            body: [
              "From Facebook Business Settings, choose the 'Security Center' Page.",
              "Refer to the image on the right to know its location.",
            ],
            image: "/assets/help_center/facebook_business_manager/verify-04-security-center.png",
            imageAlt: "Go to Security Center",
          },
          {
            heading: "5. Click the 'Start Verification' Button",
            body: [
              "In security settings, click 'Start Verification'",
              "Hack Note: If the 'Start Verification' button is greyed/disabled (like the image above), you must follow some steps to enable it.",
              "Click here to know how to enable the 'Start Verification' button if it doesn't appear or is greyed out.",
            ],
            image: "/assets/help_center/facebook_business_manager/verify-05-start-verification.png",
            imageAlt: "Click the Start Verification Button",
          },
          {
            heading: "6. Click Get Started",
            body: ["If you can see your Start Verification Button, click it & press 'Get started' on the next screen (as shown in the image above)."],
            image: "/assets/help_center/facebook_business_manager/verify-06-get-started.png",
            imageAlt: "Click Get Started",
          },
          {
            heading: "7. Select Country",
            body: ["In this step, select the country where your business is primarily based."],
            image: "/assets/help_center/facebook_business_manager/verify-07-select-country.png",
            imageAlt: "Select Country",
          },
          {
            heading: "8. Fill in Organization Details",
            body: [
              "Carefully fill in your Organization's details!",
              "In the name section, fill in the Exact Name mentioned in your legal document.",
              "In the address, write the Same Address as mentioned in your legal document.",
              "Adding a different one might cause problems with your approval from Facebook.",
              "In the address row, be sure to add only the location of your business and not the state & Pincode.",
              "E.g. If your address is 3013, Chandni Chowk, Sita Ram Bazar, Old Delhi, 110006.",
              "Then, only add '3013, Chandni Chowk, Sita Ram Bazar' in the address row.",
              "Add Delhi in City & State and 110006 in Pincode.",
              "Add the Town, State & Pincode in the next row as shown in the above image.",
              "In the phone number, it's not necessary to add your WhatsApp Business API number.",
              "You can add any other business number you wish to receive communication from on Facebook.",
              "Last, add the URL to your website. This website should contain the business's legal name at the footer so that facebook verifies that this business is linked with the legal name.",
            ],
            image: "/assets/help_center/facebook_business_manager/verify-08-organization-details.png",
            imageAlt: "Fill in Organization Details",
          },
          {
            heading: "9. Choose your company or click 'Organization not listed'",
            body: [
              "Once you submit all the details, Facebook verifies which all companies match the entered details.",
              "Choose only the company with the exact matching details with your business.",
              "You should also have your business phone number for verification.",
              "Even if your organization's not listed, don't worry. Click 'Organization not listed' & proceed to the next step.",
            ],
            image: "/assets/help_center/facebook_business_manager/verify-09-choose-company.png",
            imageAlt: "Choose your company or click Organization not listed",
          },
          {
            heading: "10. Add supporting Documents for your Business",
            body: ["If in the previous step, your business wasn't listed, add supporting documents to verify your business. Make sure to upload the same document in both places to avoid confusion."],
            image: "/assets/help_center/facebook_business_manager/verify-10-supporting-documents.png",
            imageAlt: "Add supporting Documents for your Business",
          },
          {
            heading: "11. Choose a Contact Method",
            body: [
              "Note: Email is the recommended source of contact and improves your chances of getting verified.",
              "Add your official business email ID with your same domain name (e.g. shivam@wapzio.com) & press next.",
              "If you don't have a registered email ID with your domain name, choose phone or text for verification.",
            ],
            image: "/assets/help_center/facebook_business_manager/verify-11-contact-method.png",
            imageAlt: "Choose a Contact Method",
          },
          {
            heading: "12. Verify the sent code",
            body: ["Last, verify the code sent to your Email ID or enter the OTP sent via text or phone."],
            image: "/assets/help_center/facebook_business_manager/verify-12-verify-code.png",
            imageAlt: "Verify the sent code",
          },
          {
            heading: "13. Apply & get approval for WhatsApp Business API (in 10 Minutes)",
            body: [
              "Apply for the WhatsApp Business API with Wapzio & get approval as fast as 10 minutes.",
              "You also get to try out the Wapzio platform via a 7 Days FREE Demo with features:",
              "• Engage with Unlimited Monthly Active Users.",
              "• Access to all features included in Basic Plan.",
              "• Free approval for WhatsApp Business API.",
              "• 1000 FREE Conversations per month.",
            ],
            image: "/assets/help_center/facebook_business_manager/verify-13-apply-approval.png",
            imageAlt: "Apply & get approval for WhatsApp Business API",
          },
        ],
      },
      {
        slug: "downgrade-whatsapp-business-api-number",
        title: "How to downgrade WhatsApp Business API Number?",
        summary: "The process of downgrading a WhatsApp Business API number back to the regular WhatsApp / WhatsApp Business app.",
        sections: [
          {
            body: ["The process of downgrading WhatsApp Business API number is different from deleting WhatsApp/WhatsApp Business App."],
          },
          {
            heading: "1. Go to your Facebook Business Manager",
            body: ["Open Business Settings & choose WhatsApp Accounts from the left panel."],
          },
          {
            heading: "2. Select your WhatsApp Business API account",
            body: ["If you have multiple WhatsApp Business API accounts, select the one you want to downgrade."],
            image: "/assets/help_center/facebook_business_manager/downgrade-02-select-account.png",
            imageAlt: "Select your WhatsApp Business API account",
          },
          {
            heading: "3. Go to 'Settings' & scroll down & click on 'WhatsApp Manager'",
            body: [],
            image: "/assets/help_center/facebook_business_manager/downgrade-03-whatsapp-manager.png",
            imageAlt: "Go to Settings and click on WhatsApp Manager",
          },
          {
            heading: "4. Click on 'Account Tools' & choose 'Phone Numbers'",
            body: [],
            image: "/assets/help_center/facebook_business_manager/downgrade-04-phone-numbers.png",
            imageAlt: "Click on Account Tools and choose Phone Numbers",
          },
          {
            heading: "5. Click the trash bucket icon to downgrade your WhatsApp Business API Account",
            body: [
              "After downgrading, wait for a few minutes & log in to your WhatsApp/WhatsApp Business App.",
              "Note: Downgrading your WhatsApp Business Account is now a Reversible process. You can re-create a WhatsApp Business API account using the same phone number. But, you'll permanently lose all data including messages, contacts & more stored in the WhatsApp Business API account.",
              "If you want to downgrade your number from WhatsApp/WhatsApp Business app & switch to WhatsApp Business API, follow the same steps in reverse via the WhatsApp Manager.",
            ],
            image: "/assets/help_center/facebook_business_manager/downgrade-05-final.png",
            imageAlt: "Downgrade your WhatsApp Business API Account",
          },
        ],
      },
    ],
  },
];

/**
 * Reading order on the index: get set up, then sell, then the WhatsApp API detail
 * people come back for. Selling is what a new merchant is here to do, so the two
 * Commerce categories sit directly under onboarding rather than at the end.
 */
export const HELP_CATEGORIES: HelpCategory[] = [
  ...PLATFORM_CATEGORIES.filter((c) => c.slug === "quick-start-onboarding"),
  COMMERCE_CONNECT_CATEGORY,
  COMMERCE_MESSAGES_CATEGORY,
  ...PLATFORM_CATEGORIES.filter((c) => c.slug !== "quick-start-onboarding"),
];

export const getHelpCategoryBySlug = (slug: string) => HELP_CATEGORIES.find((c) => c.slug === slug);

export const getHelpArticle = (categorySlug: string, articleSlug: string) => {
  const category = getHelpCategoryBySlug(categorySlug);
  const article = category?.articles.find((a) => a.slug === articleSlug);
  return { category, article };
};

export const getTotalArticleCount = () => HELP_CATEGORIES.reduce((sum, c) => sum + c.articles.length, 0);

export interface HelpArticleRef {
  category: HelpCategory;
  article: HelpArticle;
  href: string;
}

/** Every article with its category and URL — used by search and the sitemap. */
export const getAllHelpArticles = (): HelpArticleRef[] =>
  HELP_CATEGORIES.flatMap((category) =>
    category.articles.map((article) => ({
      category,
      article,
      href: `/help_center/${category.slug}/${article.slug}`,
    })),
  );

/**
 * The guides the index page puts up front, in the order a new merchant needs them.
 *
 * Hand-picked rather than "newest" or "most viewed": the point of the strip is to
 * answer "I have a store, what do I do" without making anyone guess which of nine
 * categories that lives in.
 */
const FEATURED_PAIRS: [category: string, article: string][] = [
  ["commerce-connect-store", "how-commerce-works"],
  ["commerce-connect-store", "connect-shopify-store"],
  ["commerce-connect-store", "connect-woocommerce-store"],
  ["commerce-connect-store", "connect-custom-store"],
  ["commerce-cart-order-messages", "commerce-whatsapp-templates"],
  ["commerce-cart-order-messages", "set-up-cart-recovery"],
];

export const getFeaturedHelpArticles = (): HelpArticleRef[] => {
  const all = getAllHelpArticles();
  return FEATURED_PAIRS.map(([categorySlug, articleSlug]) =>
    all.find((ref) => ref.category.slug === categorySlug && ref.article.slug === articleSlug),
  ).filter((ref): ref is HelpArticleRef => !!ref);
};

/**
 * Words in an article, counting typed blocks as well as plain body copy.
 *
 * Used for the "6 min read" line. It is an estimate either way, so a block type
 * this misses costs the reader nothing worse than a minute.
 */
const countWords = (article: HelpArticle): number => {
  const parts: string[] = [article.title, article.summary];

  const pushBlocks = (blocks?: HelpBlock[]) => {
    (blocks || []).forEach((block) => {
      switch (block.kind) {
        case "text":
        case "note":
          parts.push(...block.body);
          break;
        case "bullets":
          parts.push(...block.items);
          break;
        case "steps":
          block.items.forEach((step) => {
            parts.push(step.title, ...(step.body || []));
            pushBlocks(step.blocks);
          });
          break;
        case "table":
          parts.push(...block.columns, ...block.rows.flat());
          break;
        case "faq":
          block.items.forEach((item) => parts.push(item.question, ...item.answer));
          break;
        case "code":
          // Code is read, not skimmed, but nobody reads it at prose speed.
          parts.push(block.code.slice(0, Math.ceil(block.code.length / 3)));
          break;
        default:
          break;
      }
    });
  };

  article.sections.forEach((section) => {
    if (section.heading) parts.push(section.heading);
    parts.push(...(section.body || []));
    pushBlocks(section.blocks);
  });

  return parts.join(" ").split(/\s+/).filter(Boolean).length;
};

/** Reading time in whole minutes, at 200 words per minute, never less than 1. */
export const readingMinutes = (article: HelpArticle): number =>
  article.minutes || Math.max(1, Math.round(countWords(article) / 200));
