export const mockLandingData = {
  "hero": {
    "title": "Vayu POS - Smart Restaurant Billing system",
    "subtitle": "Streamline your restaurant operations",
    "requestBtn": "Request Demo",
    "pricingBtn": "View Pricing demo"
  },
  "features": [
    {
      "id": 1,
      "title": "Billing",
      "description": "Process orders instantly",
      "icon": "settings",
      "active": true
    },
    {
      "id": 2,
      "title": "testing",
      "description": "all testing",
      "icon": "analytics",
      "active": true
    },
    {
      "id": 3,
      "title": "riyjon",
      "description": "done ",
      "icon": "inventory",
      "active": true
    }
  ],
  "pricing": [
    {
      "id": 1,
      "name": "Basic",
      "price": 5999,
      "popular": true,
      "features": [
        "1 Branch",
        "Basic Billing"
      ]
    },
    {
      "id": 2,
      "name": "testing",
      "price": 99,
      "popular": false,
      "features": [
        "testing",
        "testing",
        "testing",
        "testing"
      ]
    }
  ],
  "demoForm": {
    "title": "Request Your Free Demo",
    "subtitle": "See Vayu POS in action. Fill out the form below and our team will get in touch with you shortly.",
    "submitText": "Request Demo",
    "fields": [
      {
        "key": "licenseNumber",
        "label": "Hotel License Number",
        "placeholder": "Enter license number",
        "type": "text",
        "required": true
      },
      {
        "key": "hotelName",
        "label": "Hotel Name",
        "placeholder": "Enter your restaurant/hotel name",
        "type": "text",
        "required": true
      },
      {
        "key": "ownerName",
        "label": "Owner Name",
        "placeholder": "Enter your full name",
        "type": "text",
        "required": true
      },
      {
        "key": "phone",
        "label": "Phone Number",
        "placeholder": "Enter phone number",
        "type": "tel",
        "required": true
      },
      {
        "key": "emaill",
        "label": "Email Address",
        "placeholder": "Enter your email",
        "type": "email",
        "required": true
      },
      {
        "key": "city",
        "label": "Cityyy",
        "placeholder": "Enter your city",
        "type": "text",
        "required": true
      },
      {
        "key": "branches",
        "label": "Number of Branches",
        "placeholder": "How many branches do you have?",
        "type": "number",
        "required": true
      },
      {
        "key": "message",
        "label": "Additional Message (Optional)",
        "placeholder": "Tell us more about your requirements...",
        "type": "textarea",
        "required": false
      }
    ]
  },
  "footer": {
    "brandTitle": "Vayu POS",
    "brandSubtitle": "Restaurant Management Made Easy",
    "description": "Efficient restaurant management for owners, staff, and administrators. Simplify billing, tracking, and communication in one platform.",
    "socialLinksTitle": "Follow Us",
    "socialLinks": [
      {
        "platform": "instagram",
        "url": "https://www.instagram.com/virat.kohli/?hl=en"
      }
    ],
    "contactTitle": "Contact Info",
    "contacts": [
      {
        "type": "phone",
        "value": "+91 73581 05293"
      },
      {
        "type": "email",
        "value": "support@vayupos.com"
      },
      {
        "type": "location",
        "value": "Madhapur, Hyderabad, Telangana 500032"
      }
    ],
    "copyrightText": "© 2026 Vayu POS. All rights reserved."
  }
};

export const mockLeads = [
  {
    ownerName: "Rahul Sharma",
    hotelName: "Spice Garden",
    phone: "+91 9876543210",
    email: "rahul@spicegarden.com",
    city: "Bangalore",
    branches: 2,
    message: "Interested in Pro plan for my outlets.",
    created_at: "2025-01-23T10:00:00Z"
  },
  {
    ownerName: "Priya Patel",
    hotelName: "Sunset Diner",
    phone: "+91 8765432109",
    email: "priya@sunsetdiner.com",
    city: "Mumbai",
    branches: 1,
    message: "Looking for billing software.",
    created_at: "2025-01-22T14:30:00Z"
  }
];
