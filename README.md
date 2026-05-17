
# NanoFix Mobile Solution

A Smart POS system for Mobile Repair & Accessories.

## 🚀 Free Deployment Guide (Vercel / Netlify)

This application is configured for **Static HTML/CSS/JS Export**, which means it can be hosted for free on platforms like Vercel or Netlify without a credit card.

### Manual Deployment (Drag & Drop)
1. **Build the project:** Run `npm run build` in your terminal.
2. **Locate the export:** This will create a folder named `out` in your project root.
3. **Deploy:** 
   - **Vercel:** Drag and drop the `out` folder into the [Vercel Upload](https://vercel.com/import/upload) dashboard.
   - **Netlify:** Drag and drop the `out` folder into [Netlify Drop](https://app.netlify.com/drop).

### ⚠️ Important Note on AI Features
The **Repair AI** feature requires a server to run. 
- If you use the **Static Export (Manual Upload)** method, the AI diagnostics will **not** function.
- To use AI in production for free: 
  1. Upload your code to **GitHub**.
  2. Connect your GitHub repo to **Vercel**.
  3. **Remove** `output: 'export'` from `next.config.ts`.
  4. Add your `GEMINI_API_KEY` to the Vercel **Environment Variables**.

## Features
- **Smart POS:** Camera-based QR/Barcode scanning for instant billing.
- **Inventory Management:** Track stock levels with automated low-stock alerts.
- **Repair Tracking:** Log and monitor mobile repair jobs with WhatsApp status updates.
- **AI Diagnostics:** Get instant repair estimates in LKR (powered by Genkit).
- **Security:** Protected terminal access with recovery PIN mechanism.
- **PWA Support:** Installable on mobile devices with offline support.
