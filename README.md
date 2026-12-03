# LIDEH: Street Food Availability App

React (Vite) progressive web app. Customers see which dishes are still available; sellers update in one tap; admin reviews listings.
Two data backends share one interface: browser storage (local test mode) and Firebase (production).

## 1. Local test mode (no Firebase)
Needs Node.js 18 or newer.

    npm install
    npm run dev          # http://localhost:5173

- Data is saved in the browser. Open the customer map in one tab and the seller screen in another: toggles update across tabs.
- Login code is always 123456. Admin phone: 0700 000 000. Any other number logs in as a seller.
- Admin, Overview: "Reset sample data" restores the five sample places.
- Map tiles need internet. Everything else works offline.

## 2. Going live
See DEPLOY.md.

## Reminders
- In-app lunchtime reminders: sellers get a card at their chosen times (defaults 11:30 and 13:00) with one-tap actions: everything available, everything finished, not ready and back in 30 minutes (sets the short message to the ready time), review dishes, snooze 15 minutes.
- Customers get one reminder at lunchtime (default 12:00) only when places within 2 km have food. Times and on/off are on the Reminders page (menu).
- Optional phone notifications while the app is open or installed. They stay on the device.
- Not included: alerts while the app is fully closed. That needs Firebase Cloud Messaging plus a scheduled Cloud Function (Blaze plan) or an SMS provider.

## Known limits
- Photos are compressed to about 640px and stored inside the place document (small, fast, free tier). Move to Firebase Storage if photos grow.
- Anyone can add a suggestion and increase visit counts. Add App Check and rate limits before heavy public use.
- Seller reminders and notifications (SRD later phase) are not built.
