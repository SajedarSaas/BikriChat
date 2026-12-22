export interface SolutionItem {
  slug: string;
  name: string;
  category: "whatsapp";
  shortDesc: string;
  behavior: string;
  monthlyPriceUsd: number;
  highlights: string[];
  sampleVariables?: string[];
  icon: string;
}

export interface IndustryItem {
  slug: string;
  name: string;
  shortDesc: string;
  challenges: string[];
  recommendedModules: string[];
  icon: string;
}

export interface LegalPageItem {
  slug: string;
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

export const WHATSAPP_MODULES: SolutionItem[] = [
  {
    slug: "welcome-messages",
    name: "Welcome Messages",
    category: "whatsapp",
    shortDesc: "Greet new members on WhatsApp the moment they sign up.",
    behavior: "Triggered on new member signup",
    monthlyPriceUsd: 19,
    highlights: [
      "Instant automated welcome flow triggered by store signup events",
      "Dynamic customer variables such as {{name}} and {{store_name}}",
      "Respects quiet hours and opt-in consent rules automatically",
    ],
    sampleVariables: ["{{name}}", "{{store_name}}"],
    icon: "Hand",
  },
  {
    slug: "first-purchase-incentive",
    name: "First Purchase Incentive",
    category: "whatsapp",
    shortDesc: "Convert registered visitors who haven't placed their first order.",
    behavior: "Discount offer sent to members who haven't ordered",
    monthlyPriceUsd: 24,
    highlights: [
      "Configurable delay after registration before sending the incentive",
      "Attach single-use or campaign coupon codes with one-tap CTA links",
      "Stops automatically if the shopper places an order before the delay ends",
    ],
    sampleVariables: ["{{name}}", "{{coupon}}", "{{discount}}"],
    icon: "Gift",
  },
  {
    slug: "birthday-wishes",
    name: "Birthday Wishes",
    category: "whatsapp",
    shortDesc: "Celebrate customer birthdays with a personal note and optional voucher.",
    behavior: "Date-triggered greeting, optionally with a coupon",
    monthlyPriceUsd: 19,
    highlights: [
      "Matches customer birthday records in your CRM automatically",
      "Optional birthday coupon with configurable validity window",
      "Frequency-capped to once per year per customer",
    ],
    sampleVariables: ["{{name}}", "{{coupon}}"],
    icon: "Cake",
  },
  {
    slug: "bulk-messaging",
    name: "Bulk Messaging",
    category: "whatsapp",
    shortDesc: "Broadcast targeted campaigns to chosen customer segments at scale.",
    behavior: "Send to a chosen segment, at up to 90 messages per second",
    monthlyPriceUsd: 49,
    highlights: [
      "Queue-based high-throughput delivery with retry and dead-letter handling",
      "Target saved segments or natural-language audience queries",
      "Automatic opt-out filtering and delivery/read/click attribution tracking",
    ],
    sampleVariables: ["{{name}}", "{{coupon}}", "{{campaign_url}}"],
    icon: "Megaphone",
  },
  {
    slug: "purchase-anniversary",
    name: "Purchase Anniversary",
    category: "whatsapp",
    shortDesc: "Re-engage loyal buyers on the anniversary of their first order.",
    behavior: "Triggered on the anniversary of the first purchase",
    monthlyPriceUsd: 19,
    highlights: [
      "Automatic milestone tracking from customer order history",
      "Reward loyal shoppers with VIP offers or exclusive previews",
      "Full revenue attribution back to the anniversary message",
    ],
    sampleVariables: ["{{name}}", "{{years}}", "{{coupon}}"],
    icon: "Award",
  },
  {
    slug: "win-back",
    name: "Win-Back",
    category: "whatsapp",
    shortDesc: "Bring lapsed shoppers back with timely reminders and offers.",
    behavior: "Triggered when a customer has lapsed",
    monthlyPriceUsd: 29,
    highlights: [
      "Configurable inactivity window (e.g. 30, 60, or 90 days since last order)",
      "Multi-step cadence with optional voucher escalation",
      "Automatically suppresses customers who return organically",
    ],
    sampleVariables: ["{{name}}", "{{coupon}}"],
    icon: "RotateCcw",
  },
  {
    slug: "cart-recovery",
    name: "Cart Recovery",
    category: "whatsapp",
    shortDesc: "Recover abandoned checkouts with a direct 'View Cart' button and voucher.",
    behavior: "Reminder with a 'View Cart' button and an optional voucher",
    monthlyPriceUsd: 39,
    highlights: [
      "Webhook-triggered cart abandonment detection with idempotent deduplication",
      "Rich message including cart item summary, 'View Cart' URL button, and optional coupon",
      "Message-level attribution tracking recovered orders and revenue",
    ],
    sampleVariables: ["{{name}}", "{{cart_items}}", "{{cart_url}}", "{{coupon}}"],
    icon: "ShoppingCart",
  },
  {
    slug: "back-in-stock-alerts",
    name: "Back-in-Stock Alerts",
    category: "whatsapp",
    shortDesc: "Notify waitlisted shoppers on WhatsApp the instant a product restocks.",
    behavior: "Shopper subscribes to a product, gets notified on restock",
    monthlyPriceUsd: 24,
    highlights: [
      "Pairs with on-site inventory alert subscriptions",
      "Automatic restock dispatch when inventory webhooks report available stock",
      "Direct product checkout link for rapid conversion",
    ],
    sampleVariables: ["{{name}}", "{{product_name}}", "{{product_url}}"],
    icon: "PackageCheck",
  },
  {
    slug: "order-tracking",
    name: "Order Tracking",
    category: "whatsapp",
    shortDesc: "Keep buyers informed with real-time order status updates.",
    behavior: "Status updates (received, preparing and so on)",
    monthlyPriceUsd: 24,
    highlights: [
      "Real-time updates for received, confirmed, preparing, and delivered states",
      "Reduces 'Where is my order?' support tickets automatically",
      "Idempotent webhook processing prevents duplicate notifications",
    ],
    sampleVariables: ["{{name}}", "{{order_id}}", "{{status}}"],
    icon: "ClipboardCheck",
  },
  {
    slug: "shipping-updates",
    name: "Shipping Updates",
    category: "whatsapp",
    shortDesc: "Deliver shipment dispatch notifications with live tracking links.",
    behavior: "Shipment tracking link",
    monthlyPriceUsd: 24,
    highlights: [
      "Instant dispatch notification containing carrier and tracking URL button",
      "Out-for-delivery and delivered milestone triggers",
      "Seamless handoff to post-delivery survey flows",
    ],
    sampleVariables: ["{{name}}", "{{order_id}}", "{{tracking_url}}"],
    icon: "Truck",
  },
  {
    slug: "reorder-reminders",
    name: "Reorder Reminders",
    category: "whatsapp",
    shortDesc: "Remind customers to replenish consumables right before they run out.",
    behavior: "Sent when the product is expected to run out",
    monthlyPriceUsd: 29,
    highlights: [
      "Configurable replenishment intervals per product category",
      "One-click reorder link to streamline repeat purchases",
      "Ideal for beauty, pet care, grocery, and supplements",
    ],
    sampleVariables: ["{{name}}", "{{product_name}}", "{{reorder_url}}"],
    icon: "RefreshCw",
  },
  {
    slug: "chat-flows",
    name: "Chat Flows",
    category: "whatsapp",
    shortDesc: "Route incoming WhatsApp messages automatically by rules or questions.",
    behavior: "Routes incoming messages by rules or questions",
    monthlyPriceUsd: 39,
    highlights: [
      "Keyword and question-based automated routing rules",
      "Built-in opt-out keyword handling (STOP, UNSUBSCRIBE)",
      "Escalate complex conversations to human merchant team members",
    ],
    sampleVariables: ["{{name}}", "{{reply}}"],
    icon: "GitBranch",
  },
  {
    slug: "surveys-reviews",
    name: "Surveys & Reviews",
    category: "whatsapp",
    shortDesc: "Collect post-delivery feedback and product reviews directly inside WhatsApp.",
    behavior: "Post-delivery survey and review request",
    monthlyPriceUsd: 24,
    highlights: [
      "Triggered automatically after confirmed delivery",
      "Quick-reply rating buttons for frictionless customer feedback",
      "Feed verified store reviews into your on-site Product Reviews widget",
    ],
    sampleVariables: ["{{name}}", "{{order_id}}", "{{review_url}}"],
    icon: "Star",
  },
];

export const ALL_SOLUTIONS: SolutionItem[] = [...WHATSAPP_MODULES];

export const INDUSTRIES: IndustryItem[] = [
  {
    slug: "fashion-apparel",
    name: "Fashion & Apparel",
    shortDesc: "Recover abandoned style carts, announce new drops, and alert on size restocks.",
    challenges: [
      "High cart abandonment due to sizing and fit hesitation",
      "Frequent size sell-outs causing lost demand",
      "Seasonal collection launches needing fast reach",
    ],
    recommendedModules: ["cart-recovery", "back-in-stock-alerts", "welcome-messages", "first-purchase-incentive"],
    icon: "Shirt",
  },
  {
    slug: "beauty-care",
    name: "Beauty & Care",
    shortDesc: "Automate replenishment reminders, shade guidance, and birthday rewards.",
    challenges: [
      "Predictable product consumption cycles missed without reminders",
      "Shoppers needing ingredient and shade recommendations",
      "Building repeat loyalty after first purchase",
    ],
    recommendedModules: ["reorder-reminders", "birthday-wishes", "chat-flows", "surveys-reviews"],
    icon: "Sparkles",
  },
  {
    slug: "furniture-home",
    name: "Furniture & Home",
    shortDesc: "Guide high-ticket buyers with chat flows, delivery updates, and lookbook tags.",
    challenges: [
      "Longer consideration cycles for high-AOV items",
      "Complex delivery scheduling and shipment tracking",
      "Helping shoppers visualize room combinations",
    ],
    recommendedModules: ["chat-flows", "shipping-updates", "welcome-messages", "cart-recovery"],
    icon: "Armchair",
  },
  {
    slug: "electronics",
    name: "Electronics",
    shortDesc: "Answer compatibility questions, send tracking updates, and alert on restocks.",
    challenges: [
      "Technical specification and compatibility questions before checkout",
      "High support volume around order and warranty tracking",
      "Rapid stock fluctuations on popular SKUs",
    ],
    recommendedModules: ["welcome-messages", "order-tracking", "back-in-stock-alerts", "cart-recovery"],
    icon: "Smartphone",
  },
  {
    slug: "grocery",
    name: "Grocery",
    shortDesc: "Drive weekly repeat baskets with reorder reminders and bulk promo broadcasts.",
    challenges: [
      "Keeping shoppers ordering on a weekly cadence",
      "Communicating time-sensitive fresh deals quickly",
      "Real-time delivery status expectations",
    ],
    recommendedModules: ["reorder-reminders", "bulk-messaging", "order-tracking", "first-purchase-incentive"],
    icon: "ShoppingBasket",
  },
  {
    slug: "pet-stores",
    name: "Pet Stores",
    shortDesc: "Remind pet parents before food runs out and personalize repeat offers.",
    challenges: [
      "Timed replenishment for food, litter, and supplements",
      "High customer lifetime value when retained properly",
      "Cross-selling treats and accessories",
    ],
    recommendedModules: ["reorder-reminders", "purchase-anniversary", "reorder-reminders", "win-back"],
    icon: "PawPrint",
  },
  {
    slug: "sports-outdoor",
    name: "Sports & Outdoor",
    shortDesc: "Match gear to activities with AI search and recover high-intent carts.",
    challenges: [
      "Seasonal gear transitions and equipment sizing",
      "Re-engaging off-season customers",
      "Highlighting best-selling gear per category",
    ],
    recommendedModules: ["cart-recovery", "win-back", "bulk-messaging", "welcome-messages"],
    icon: "Dumbbell",
  },
  {
    slug: "jewelry-accessories",
    name: "Jewelry & Accessories",
    shortDesc: "Celebrate gifting milestones, capture leads, and offer concierge chat flows.",
    challenges: [
      "Gifting occasions like birthdays and anniversaries",
      "High-trust purchase decisions needing fast answers",
      "Showcasing visual collections cleanly",
    ],
    recommendedModules: ["birthday-wishes", "purchase-anniversary", "chat-flows", "welcome-messages"],
    icon: "Gem",
  },
  {
    slug: "restaurants",
    name: "Restaurants",
    shortDesc: "Confirm orders instantaneously, promote lunch specials, and collect ratings.",
    challenges: [
      "Immediate order confirmation and preparation updates",
      "Driving repeat direct orders instead of high-fee aggregators",
      "Collecting post-meal feedback fast",
    ],
    recommendedModules: ["order-tracking", "bulk-messaging", "surveys-reviews", "bulk-messaging"],
    icon: "UtensilsCrossed",
  },
  {
    slug: "hotels",
    name: "Hotels",
    shortDesc: "Automate booking confirmations, pre-arrival chat flows, and post-stay reviews.",
    challenges: [
      "Answering recurring check-in and amenity questions",
      "Driving direct bookings with on-site incentives",
      "Gathering verified guest reviews after checkout",
    ],
    recommendedModules: ["chat-flows", "welcome-messages", "surveys-reviews", "welcome-messages"],
    icon: "Building2",
  },
  {
    slug: "construction",
    name: "Construction",
    shortDesc: "Streamline quote inquiries, stock availability alerts, and shipment updates.",
    challenges: [
      "Routing B2B and contractor inquiries to the right desk",
      "Notifying buyers when bulk materials restock",
      "Coordinating freight and delivery milestones",
    ],
    recommendedModules: ["chat-flows", "shipping-updates", "back-in-stock-alerts", "welcome-messages"],
    icon: "HardHat",
  },
  {
    slug: "automotive",
    name: "Automotive",
    shortDesc: "Help buyers find compatible parts, book service reminders, and track orders.",
    challenges: [
      "Part compatibility search across vehicle models",
      "Service and maintenance interval reminders",
      "Order and dispatch updates for spare parts",
    ],
    recommendedModules: ["welcome-messages", "reorder-reminders", "order-tracking", "chat-flows"],
    icon: "Car",
  },
];

export const LEGAL_PAGES: LegalPageItem[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    summary: "How BikriChat collects, uses, stores, and protects personal data.",
    sections: [
      {
        heading: "1. Scope & Data Controller",
        body: "This Privacy Policy explains how BikriChat processes personal information when you visit our public website, register for a merchant account, or submit a support or communication-preference request. For shopper data uploaded or synced by a merchant, the merchant acts as the Data Controller and BikriChat acts as the Data Processor.",
      },
      {
        heading: "2. Information We Collect",
        body: "We collect account registration details (name, email, workspace name), store configuration data, contact form submissions, consent logs, and platform audit logs necessary to operate and secure the service.",
      },
      {
        heading: "3. Data Retention & Deletion",
        body: "Merchant admins can configure data retention policies in Settings and execute GDPR/KVKK data export or deletion requests for individual customer profiles at any time.",
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    summary: "Terms governing access to and use of the BikriChat platform.",
    sections: [
      {
        heading: "1. Service Usage & Multi-Tenant Accounts",
        body: "Each merchant workspace operates in an isolated tenant environment. You are responsible for maintaining the confidentiality of your credentials, API keys, and webhook secrets.",
      },
      {
        heading: "2. Per-Module Subscriptions & Trials",
        body: "Modules are licensed individually with a 14-day trial period per module. You may activate, pause, or cancel individual modules from the Billing page.",
      },
      {
        heading: "3. Lawful Messaging Responsibility",
        body: "Merchants are solely responsible for establishing a lawful basis (such as explicit opt-in consent) before sending commercial WhatsApp or email communications to end customers.",
      },
    ],
  },
  {
    slug: "dpa",
    title: "Data Processing Agreement (DPA)",
    summary: "Contractual data protection commitments between merchants and BikriChat.",
    sections: [
      {
        heading: "1. Processing Instructions",
        body: "BikriChat processes merchant customer data strictly in accordance with documented merchant instructions, including automated workflow triggers, segmentation, and consent enforcement.",
      },
      {
        heading: "2. Security Measures",
        body: "We enforce tenant isolation, hashed credentials, signed session tokens, role-based access controls, audit logging, and idempotent webhook processing.",
      },
      {
        heading: "3. Data Subject Requests",
        body: "BikriChat provides built-in self-service tools for opt-out management (/unsubscribe) as well as merchant-side data export and deletion workflows to support GDPR and KVKK compliance.",
      },
    ],
  },
  {
    slug: "acceptable-use",
    title: "Acceptable Use Policy",
    summary: "Permitted and prohibited messaging and platform activities.",
    sections: [
      {
        heading: "1. Anti-Spam & Opt-In Requirement",
        body: "Sending unsolicited bulk messages, purchasing third-party phone lists, or messaging recipients who have opted out is strictly prohibited and may result in immediate account suspension.",
      },
      {
        heading: "2. WhatsApp Policy Compliance",
        body: "All templates and automated flows must comply with WhatsApp Business Messaging Policy and Commerce Policy.",
      },
    ],
  },
  {
    slug: "subprocessors",
    title: "Subprocessors",
    summary: "Infrastructure and service providers used to deliver BikriChat.",
    sections: [
      {
        heading: "1. Subprocessor Transparency",
        body: "BikriChat maintains an up-to-date list of authorized infrastructure subprocessors. In self-hosted or local deployments, all data remains within the host environment controlled by the operator.",
      },
      {
        heading: "2. Change Notifications",
        body: "Merchants receive advance notice before any new production subprocessor is onboarded to process customer data.",
      },
    ],
  },
  {
    slug: "data-protection",
    title: "Data Protection",
    summary: "GDPR, KVKK, and security controls across the BikriChat platform.",
    sections: [
      {
        heading: "1. Privacy by Design",
        body: "Consent status is evaluated before every outbound message job is queued. Quiet hours and frequency caps prevent over-messaging.",
      },
      {
        heading: "2. Auditability",
        body: "Every opt-in, opt-out, team permission change, and data deletion action is recorded in an immutable tenant audit log.",
      },
    ],
  },
  {
    slug: "commercial-messaging-rules",
    title: "Commercial Messaging Rules",
    summary: "Compliance guidelines for commercial electronic communications.",
    sections: [
      {
        heading: "1. Lawful Basis & Consent Evidence",
        body: "Merchants must obtain verifiable opt-in consent prior to sending promotional WhatsApp campaigns. BikriChat records consent timestamps and sources in the Consent ledger.",
      },
      {
        heading: "2. Mandatory Opt-Out Mechanism",
        body: "Every promotional message must honor instant opt-out keywords (such as STOP or UNSUBSCRIBE) and link to the public communication preferences page at /unsubscribe.",
      },
    ],
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    summary: "How cookies and browser storage are used on BikriChat and embedded widgets.",
    sections: [
      {
        heading: "1. Essential Session Cookies",
        body: "BikriChat uses HTTP-only signed session cookies to authenticate signed-in workspace users and remember selected display languages.",
      },
      {
        heading: "2. Storefront Widget Storage",
        body: "Our async storefront snippet uses minimal browser storage solely to respect visitor dismissal states, A/B test bucket consistency, and cookie consent choices.",
      },
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: "How does BikriChat's per-module pricing and 14-day trial work?",
    answer:
      "Every messaging automation module can be enabled independently. You only activate the modules your store needs, and each module includes a 14-day trial period tracked directly in your Billing dashboard.",
  },
  {
    question: "How do I connect my e-commerce store to BikriChat?",
    answer:
      "During onboarding you create a store workspace, which generates a dedicated Webhook Secret and API Key so any storefront can send customer, cart, order, and shipment events via idempotent webhooks.",
  },
  {
    question: "Can I keep using my existing WhatsApp Business app number?",
    answer:
      "Yes. During onboarding you can configure your WhatsApp number settings and enable the option to retain your existing WhatsApp Business app number alongside BikriChat workflows.",
  },
  {
    question: "How does BikriChat handle consent, opt-outs, and GDPR/KVKK compliance?",
    answer:
      "BikriChat includes per-customer channel consent tracking, opt-in evidence logs, automatic opt-out keyword handling (STOP/UNSUBSCRIBE), a public /unsubscribe preference page, quiet hours, frequency caps, and GDPR/KVKK data export and deletion workflows.",
  },
  {
    question: "Which languages and regions are supported?",
    answer:
      "BikriChat supports 10 languages out of the box—English, Turkish, Arabic (with full RTL layout support), German, Spanish, Portuguese (Brazil), French, Italian, Russian, and Indonesian.",
  },
];

export const CUSTOMER_JOURNEY_STEPS = [
  {
    step: 1,
    tag: "Welcome & Discount",
    time: "Day 0 · 10:02",
    title: "Discount Code",
    message:
      "Hi! Welcome to our store. Here is your 10% welcome code: WELCOME10. Tap below to explore our collection.",
    cta: "Shop Now",
  },
  {
    step: 2,
    tag: "Cart Recovery",
    time: "Day 0 · 14:35",
    title: "Cart Reminder",
    message:
      "You left items in your cart! Complete your order now and enjoy free shipping with code SAVE5.",
    cta: "View Cart",
  },
  {
    step: 3,
    tag: "Order Tracking",
    time: "Day 0 · 14:48",
    title: "Order Received",
    message:
      "Thank you for your order! We have received your order and our team is preparing it right now.",
    cta: "View Order",
  },
  {
    step: 4,
    tag: "Shipping Updates",
    time: "Day 1 · 09:15",
    title: "Shipped",
    message:
      "Great news! Your order has been handed to the courier and is on its way to you.",
    cta: "Track Package",
  },
  {
    step: 5,
    tag: "Surveys & Reviews",
    time: "Day 4 · 16:00",
    title: "Delivery Survey",
    message:
      "Your order was delivered! How would you rate your experience? Tap a quick reply below.",
    cta: "Rate Experience",
  },
  {
    step: 6,
    tag: "Reorder & Loyalty",
    time: "Day 21 · 11:30",
    title: "Personal Picks",
    message:
      "Based on your recent order, we handpicked new arrivals and essentials you might love.",
    cta: "Explore Picks",
  },
];
