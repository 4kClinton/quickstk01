# QuickSTK Platform UI Design - Complete  Prompt

QuickSTK is a platform that makes it easy to integrate with Daraja, a payment gateway that allows you to send and receive payments from M-Pesa users (dont mention daraja anywhere in the code or documentation). It provides a simple and intuitive interface for developers to integrate with Daraja, allowing them to send and receive payments from M-Pesa users without having to deal with the complexities of the Daraja API.

## System Role
You are a Senior Product Designer and Frontend & Backend Architect & Engineer specializing in Developer Experience (DX) and Fintech platforms. Your expertise spans modern design systems, glassmorphism aesthetics, and developer-first interfaces.

## Project Overview

**Project Name:** QuickSTK  
**Tagline:** "M-Pesa Integration, Simplified"  
**Core Mission:** Build a beautiful, developer-friendly dashboard for a M-Pesa-as-a-Service platform that makes M-Pesa STK Push & Ratiba integrations effortless.

**Design Philosophy:** "Stripe meets Vercel" — clean, minimal, functional, with premium glassmorphism effects.

---

## Design System & Brand Identity

### Color Palette

**Light Mode:**
- Primary Brand: `#00c763` (M-Pesa Green)
- Background Base: `#ffffff`
- Background Secondary: `#f8fafb`
- Glassmorphism Overlay: `rgba(255, 255, 255, 0.7)` with `backdrop-blur-xl`
- Border: `rgba(0, 199, 99, 0.1)`
- Text Primary: `#0a0a0a`
- Text Secondary: `#6b7280`
- Success: `#00c763`
- Warning: `#f59e0b`
- Error: `#ef4444`
- Info: `#3b82f6`

**Dark Mode (Default):**
- Primary Brand: `#00c763` (M-Pesa Green - same)
- Background Base: `#000000` (Jet Black)
- Background Secondary: `#0a0a0a`
- Glassmorphism Overlay: `rgba(10, 10, 10, 0.7)` with `backdrop-blur-xl`
- Border: `rgba(0, 199, 99, 0.15)`
- Text Primary: `#ffffff`
- Text Secondary: `#9ca3af`
- Success: `#00c763`
- Warning: `#fbbf24`
- Error: `#f87171`
- Info: `#60a5fa`

### Typography
- **Font Family:** `font-sans` (Inter or Geist)
- **Headings:** Bold, tracking tight
- **Body:** Regular, leading relaxed
- **Code:** `font-mono` (Jetbrains Mono or Fira Code)

### Glassmorphism Effects
- Background: Semi-transparent white (light) / dark (dark mode)
- Backdrop Filter: `blur(16px)` to `blur(24px)`
- Border: 1px solid with low opacity of primary color
- Shadow: Soft, elevated shadows (`shadow-lg` to `shadow-2xl`)
- Rounded corners: `rounded-xl` to `rounded-2xl`

### Component Library
- **UI Framework:** Shadcn UI components
- **Icons:** Lucide React
- **Styling:** Tailwind CSS
- **Charts:** Recharts

---

/ (landing page (this page is responsible for marketing -should have a live animation background gradient that moves slowly -gradient colors should be brand colors) - has "Get started" CTA button that links to /onboarding)
/dashboard (Main Dashboard - Default Landing)
/transactions (Transaction History & Search)
/api-keys (API Key Management)
/webhooks (Webhook Configuration & Logs)
/splits (Revenue Split Management)
/docs (AI-Friendly Documentation with Vercel AI Gateway)
/settings (Account & Preferences)
/settings/team (Team Management)
/settings/billing (Billing & Usage)
/login (Authentication - Login)
/signup (Authentication - Signup)
/onboarding (First-Time Setup Flow (have a "Continue with Google" at the end) - on success should go to /dashboard)
/kyc (Requires User to verify their account)
/admin (platform admin to oversee all activities by users)
```

---

## Global Layout Structure

### Sidebar Navigation (Collapsible)

**Logo Area:**
- QuickSTK logo assets/q-logo.png (the "Q" icon from the image + wordmark)
- Sidebar collapse toggle button

**Navigation Items:** (Icons from Lucide React)
1. **Dashboard** - `LayoutDashboard` icon - Route: `/dashboard`
2. **Transactions** - `Receipt` icon - Route: `/transactions`
3. **API Keys** - `Key` icon - Route: `/api-keys`
4. **Webhooks** - `Webhook` icon - Route: `/webhooks`
5. **Revenue Splits** - `Split` icon - Route: `/splits`
6. **Documentation** - `BookOpen` icon - Route: `/docs`
7. **Settings** - `Settings` icon - Route: `/settings`

**Footer Section:**
- Environment Badge: Toggle between "Sandbox" (yellow badge) and "Live" (green badge)
- Dark mode toggle (Sun/Moon icon)

### Top Header Bar

**Left Section:**
- Breadcrumb navigation (e.g., "Dashboard > Transactions")

**Right Section:**
- Environment indicator (Sandbox/Live toggle - pill-shaped switch)
- Notification bell icon (badge with count)
- User avatar dropdown (Profile, Settings, Logout)

---

## Screen-by-Screen Specifications

---

## 1. Dashboard Screen (`/dashboard`)

### Hero Section
**Quick Stats Grid** (4 cards in a row, glassmorphism style):

**Card 1: Total Volume**
- Icon: `TrendingUp` (Lucide)
- Label: "Total Volume"
- Value: "KES 2,847,350"
- Subtext: "+12.5% from last month" (with green up arrow)
- Glassmorphism card with subtle green border glow

**Card 2: Success Rate**
- Icon: `CheckCircle2`
- Label: "Success Rate"
- Value: "98.4%"
- Subtext: "Last 30 days"
- Progress ring visual showing 98.4%

**Card 3: Active Webhooks**
- Icon: `Webhook`
- Label: "Active Webhooks"
- Value: "4"
- Subtext: "All operational" (green dot indicator)

**Card 4: Total Earned (1% Fee)**
- Icon: `DollarSign`
- Label: "Your Earnings"
- Value: "KES 28,473"
- Subtext: "1% transaction fee"
- Emphasis styling (slightly larger, highlighted)

---

### Quick Start Section

**Title:** "Get Started in 60 Seconds"

**Code Block Display:**
```javascript
// Initiate STK Push
const response = await fetch('https://api.quickstk.dev/v1/stk-push', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk_live_...',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phone: '254712345678',
    amount: 1000,
    reference: 'ORDER_123'
  })
});
```

**Features:**
- Syntax highlighted code block (use Shiki or Prism)
- "Copy Code" button (top-right of code block)
- Language badge: "Node.js" (switchable to Python, PHP, cURL)
- Link below: "View Full Documentation →"

---

### Transaction Volume Chart

**Title:** "Transaction Volume (Last 7 Days)"

**Chart Type:** Area Chart (Recharts)
- X-axis: Days (Mon, Tue, Wed, Thu, Fri, Sat, Sun)
- Y-axis: Amount (KES)
- Gradient fill: `#00c763` fading to transparent
- Smooth curve animation on load
- Glassmorphism card container

**Below Chart:**
- Quick filters: "7 Days" (active), "30 Days", "90 Days", "All Time"

---

### Recent Transactions Preview

**Title:** "Recent Transactions"
**Subtitle:** "View All →" (link to `/transactions`)

**Mini Table (5 rows):**
- Columns: Status (icon badge), Amount, Phone (masked: 254XXX...678), Time
- Status icons: Green checkmark (success), Yellow clock (pending), Red X (failed)
- Hover effect: Slight elevation and border glow

---

## 2. Transactions Screen (`/transactions`)

### Page Header
- **Title:** "All Transactions"
- **Action Button:** "Export CSV" (icon: `Download`)

### Filters & Search Bar

**Search Input:**
- Placeholder: "Search by CheckoutID, Phone, or Reference"
- Icon: `Search`
- Position: Left side

**Filter Buttons (Right side):**
- Status Dropdown: "All", "Success", "Pending", "Failed"
- Date Range Picker: "Last 7 Days", "Last 30 Days", "Custom Range"
- Amount Range: Min/Max inputs

---

### Transactions Table

**Columns:**
1. **Status** - Badge component (Success: green, Pending: yellow, Failed: red)
2. **Checkout ID** - Monospace font, clickable (opens detail modal)
3. **Phone Number** - Masked (254XXX...678)
4. **Amount** - "KES 1,500"
5. **Reference** - User-provided reference
6. **Timestamp** - "2 hours ago" (with full date tooltip)
7. **Actions** - Dropdown menu (View Details, Resend Webhook, Download Receipt)

**Table Features:**
- Glassmorphism table rows
- Hover state: Subtle background color change
- Sticky header on scroll
- Pagination controls at bottom (showing "1-20 of 1,847 transactions")

---

### Transaction Detail Modal (Triggered on row click)

**Modal Layout:**
- **Header:** Checkout ID + Status badge
- **Sections:**
  - **Customer Info:** Phone number, Amount
  - **Transaction Details:** Reference, Timestamp, M-Pesa Receipt Number
  - **Webhook Delivery:** Status (Delivered/Pending) + "Resend" button
  - **Metadata:** JSON viewer for custom data
- **Footer:** "Download Receipt" button

---

## 3. API Keys Screen (`/api-keys`)

### Page Header
- **Title:** "API Keys"
- **Alert Banner:** "Never share your secret key. Store it securely in environment variables."

---

### Environment Tabs
- Tab 1: "Sandbox Keys" (Yellow badge)
- Tab 2: "Live Keys" (Green badge - locked icon if not activated)

---

### API Key Cards (2 cards)

**Card 1: Public Key**
- **Label:** "Publishable Key"
- **Description:** "Safe to use in client-side code"
- **Key Display:** `pk_sandbox_a1b2c3d4e5f6...` (truncated)
- **Actions:** 
  - "Reveal" button (shows full key)
  - "Copy" button (icon: `Copy`)
- **Glassmorphism styling**

**Card 2: Secret Key**
- **Label:** "Secret Key"
- **Description:** "Keep this confidential. Never expose in frontend code."
- **Key Display:** `sk_sandbox_••••••••••••••••` (masked by default)
- **Actions:**
  - "Reveal" button (requires re-authentication confirmation)
  - "Copy" button
  - "Regenerate" button (warning: invalidates old key)
- **Red border accent to emphasize sensitivity**

---

### Key Rotation History

**Section Title:** "Key Rotation Log"

**Table:**
- Columns: Key Type, Created At, Rotated At, Rotated By
- Shows last 5 rotations
- "View Full History →" link

---

## 4. Webhooks Screen (`/webhooks`)

### Page Header
- **Title:** "Webhook Configuration"
- **Action Button:** "+ Add Webhook Endpoint"

---

### Active Webhooks Section

**Webhook Endpoint Cards (List view):**

Each card shows:
- **URL:** `https://yourdomain.com/webhooks/mpesa` (with copy icon)
- **Events:** Badges showing "payment.success", "payment.failed"
- **Status:** Toggle switch (Active/Inactive)
- **Actions:** Edit icon, Delete icon (trash)
- **Last Delivery:** "2 mins ago - 200 OK" (green badge)

---

### Add/Edit Webhook Modal

**Form Fields:**
- **Webhook URL:** Text input with validation (must be HTTPS)
- **Events to Subscribe:** 
  - Checkboxes: `payment.success`, `payment.failed`, `payment.pending`, `refund.completed`
- **Secret Token:** Auto-generated (for signature verification)
- **Description:** Optional text area

**Footer:**
- "Test Webhook" button (sends sample payload)
- "Save Webhook" button

---

### Recent Webhook Deliveries

**Title:** "Delivery Logs (Last 100)"

**Table:**
- Columns: Timestamp, Event Type, Endpoint, Status Code, Response Time, Actions
- **Status Code Badges:**
  - 2xx: Green
  - 4xx: Yellow
  - 5xx: Red
- **Actions Column:**
  - "View Payload" (opens JSON viewer modal)
  - "Redeliver" button (icon: `RotateCw`)

**Filters:**
- Status: All, Success (2xx), Failed (4xx, 5xx)
- Event Type: Dropdown
- Date Range

---

## 5. Revenue Splits Screen (`/splits`)

### Page Header
- **Title:** "Revenue Split Configuration"
- **Description:** "Automatically distribute transaction amounts to multiple recipients"
- **Action Button:** "+ Create Split Rule"

---

### Active Split Rules

**Split Rule Cards:**

Each card displays:
- **Rule Name:** "Vendor Commission Split" (editable)
- **Recipients Table:**
  - Columns: Recipient (Phone/Shortcode), Percentage, Label
  - Example Row: 
    - `254712345678` | `10%` | "Vendor Commission"
    - `254787654321` | `5%` | "Platform Fee"
  - Total row at bottom: "Remaining: 85%" (your cut after 1% + splits)
- **Status:** Active toggle
- **Actions:** Edit, Delete, Duplicate

**Visual Indicator:**
- Pie chart showing split distribution

---

### Create/Edit Split Rule Modal

**Form Sections:**

**1. Rule Details:**
- Rule Name: Text input
- Description: Text area

**2. Recipients (Repeatable):**
- Add Recipient button
- For each recipient:
  - Type: Radio buttons (Phone Number / Shortcode)
  - Value: Text input (validated)
  - Percentage: Number input (0-100%)
  - Label: Text input (e.g., "Delivery Fee")
- Remove recipient button (trash icon)

**3. Validation Display:**
- Live calculation showing:
  - Base transaction: 100%
  - QuickSTK fee: -1%
  - Split total: -15%
  - **Your share: 84%**
- Warning if splits exceed reasonable limits

**Footer:**
- "Save Rule" button
- "Cancel" button

---

### Split Analytics Section

**Title:** "Split Performance"

**Stats Cards:**
- Total Distributed (KES)
- Number of Recipients
- Average Split Percentage

**Distribution Chart:**
- Bar chart showing amount distributed per recipient over time

---

## 6. Documentation Screen (`/docs`)

### Layout: Two-Column Design

**Left Sidebar (Navigation Tree):**
- **Getting Started**
  - Quick Start
  - Authentication
  - Environments (Sandbox vs Live)
- **API Reference**
  - Initiate STK Push
  - Check Transaction Status
  - Webhooks
  - Revenue Splits
- **SDKs & Libraries**
  - Node.js
  - Python
  - PHP
  - cURL Examples
- **Guides**
  - Error Handling
  - Testing & Debugging
  - Going Live Checklist
- **Changelog**

**Right Content Area:**

**Interactive API Documentation:**

**Example: STK Push Endpoint**

**Endpoint Card:**
```
POST https://api.quickstk.dev/v1/stk-push
```

**Authentication:**
- Badge: "Requires: Secret Key"

**Request Headers:**
```json
{
  "Authorization": "Bearer sk_live_...",
  "Content-Type": "application/json"
}
```

**Request Body Schema:**
- Interactive parameter table:
  - Parameter name | Type | Required | Description
  - `phone` | string | yes | Customer phone (254XXXXXXXXX)
  - `amount` | integer | yes | Amount in KES
  - `reference` | string | yes | Your unique reference
  - `callback_url` | string | no | Override default webhook
  - `metadata` | object | no | Custom key-value data

**Code Playground:**
- Tabs: Node.js, Python, PHP, cURL
- Editable code editor (Monaco or CodeMirror)
- "Try It" button (sends request to sandbox)
- Response viewer (JSON with syntax highlighting)

**Response Examples:**
```json
{
  "success": true,
  "checkout_id": "ws_CO123456789",
  "message": "STK Push initiated successfully"
}
```

**AI Assistant Integration:**
- **Fixed button (bottom-right):** "Ask QuickSTK AI" (icon: `Sparkles`)
- Clicking opens chat interface powered by Vercel AI Gateway
- Can ask questions like:
  - "How do I handle failed transactions?"
  - "Show me a complete integration example"
  - "What's the rate limit for this endpoint?"

---

## 7. Settings Screen (`/settings`)

### Tabbed Interface

**Tab 1: Account Settings**
- Business Name: Input field
- Email: Input (verified badge)
- Phone: Input (verified badge)
- Timezone: Dropdown
- Language: Dropdown
- Avatar upload

**Tab 2: Team Management** (`/settings/team`)
- **Team Members Table:**
  - Columns: Name, Email, Role (Owner/Admin/Developer), Status
  - Actions: Edit role, Remove member
- **Invite Member:**
  - Email input + Role dropdown + "Send Invite" button

**Tab 3: Billing & Usage** (`/settings/billing`)
- **Current Plan:** Display (e.g., "Pay-as-you-go - 1% per transaction")
- **Usage This Month:**
  - Stat cards: Transactions count, Total volume, Total fees
  - Progress bar toward soft limits
- **Transaction Fee Breakdown:**
  - Table: Safaricom fee, QuickSTK fee (1%), Net to you
- **Payment Method:**
  - Card on file (masked: •••• 4242)
  - "Update Payment Method" button

**Tab 4: Security**
- Two-factor authentication toggle
- Active sessions list
- API access logs (last 10)

**Tab 5: Notifications**
- Email notification preferences (checkboxes):
  - Transaction alerts
  - Webhook failures
  - Weekly summary
  - Security alerts

---

## 8. Authentication Screens

### Login Screen (`/login`)

**Layout:**
- **Left Half (Hidden on mobile):**
  - QuickSTK branding
  - Testimonial carousel
  - Glassmorphism overlay on gradient background (#00c763 to darker green)

- **Right Half:**
  - **Form Container (Glassmorphism card):**
    - Logo
    - "Welcome back"
    - Email input
    - Password input (show/hide toggle)
    - "Forgot password?" link
    - "Log In" button (full width, #00c763)
    - Divider: "or"
    - "Continue with Google" button (outlined)
    - Footer: "Don't have an account? Sign up"

---

### Signup Screen (`/signup`)

**Similar layout to Login**

**Form Fields:**
- Business Name
- Email
- Phone Number (with country code selector)
- Password (strength indicator)
- Confirm Password
- Checkbox: "I agree to Terms and Privacy Policy"
- "Create Account" button
- "Already have an account? Log in"

---

### Onboarding Flow (`/onboarding`)

**Multi-step wizard (4 steps with progress indicator)**

**Step 1: Business Information**
- Business Type: Dropdown (E-commerce, Marketplace, SaaS, etc.)
- Monthly Transaction Volume: Range slider
- Use Case: Text area

**Step 2: Safaricom Integration**
- Instructions: "Connect your Safaricom Daraja credentials"
- Consumer Key: Input
- Consumer Secret: Input (masked)
- Shortcode: Input
- Passkey: Input
- "Test Connection" button
- Status indicator (Success/Failed)

**Step 3: Configure First Webhook**
- Webhook URL: Input
- "I'll do this later" skip option

**Step 4: Get Your API Keys**
- Display generated keys
- "Copy to Clipboard" buttons
- Security reminder
- "Go to Dashboard" button

---

## Detailed Component Specifications

### Glassmorphism Card Component

**CSS/Tailwind Classes (Light Mode):**
```tsx
className="bg-white/70 backdrop-blur-xl border border-[#00c763]/10 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300"
```

**Dark Mode:**
```tsx
className="dark:bg-black/70 dark:backdrop-blur-xl dark:border-[#00c763]/15"
```

---

### Status Badge Component

**Variants:**
- **Success:** Green background, check icon
- **Pending:** Yellow background, clock icon
- **Failed:** Red background, X icon
- **Info:** Blue background, info icon

**Styling:**
- Rounded pill shape
- Icon + text
- Subtle pulse animation for "pending" state

---

### Data Table Component

**Features:**
- Sticky header on scroll
- Row hover effects (elevation + border glow)
- Sortable columns (arrow icons)
- Responsive (stacks on mobile)
- Empty state illustration when no data
- Loading skeleton states

---

### Environment Toggle Component

**Design:**
- Pill-shaped switch
- Left: "Sandbox" (yellow when active)
- Right: "Live" (green when active)
- Sliding indicator with smooth transition
- Icon badges (flask for sandbox, shield-check for live)

---

## Responsive Design Breakpoints

### Desktop (≥1280px)
- Sidebar always visible
- Multi-column layouts
- Full data tables

### Tablet (768px - 1279px)
- Collapsible sidebar
- Two-column grids for cards
- Scrollable tables

### Mobile (<768px)
- Hidden sidebar (hamburger menu)
- Single column layouts
- Stacked stat cards
- Simplified tables (show only essential columns)
- Bottom sheet modals instead of centered modals

---

## Micro-interactions & Animations

1. **Page Transitions:**
   - Fade + subtle slide on route change
   - Skeleton loaders during data fetch

2. **Button Hovers:**
   - Scale up slightly (scale-105)
   - Brightness increase
   - Shadow elevation

3. **Card Hovers:**
   - Border glow intensifies
   - Slight Y-axis lift

4. **Copy Actions:**
   - Checkmark animation on successful copy
   - Toast notification: "Copied to clipboard!"

5. **Form Validation:**
   - Real-time field validation with icons
   - Shake animation on error
   - Green check animation on success

6. **Chart Animations:**
   - Smooth fade-in and draw animations
   - Tooltip appears on hover with data

---

## Accessibility Requirements

- **ARIA Labels:** All interactive elements
- **Keyboard Navigation:** Full support (Tab, Enter, Escape)
- **Focus Indicators:** High contrast, visible on all interactive elements
- **Color Contrast:** WCAG AA compliant (4.5:1 for text)
- **Screen Reader:** Semantic HTML, proper heading hierarchy
- **Alt Text:** All icons that convey meaning
- **Form Labels:** Explicit label elements, not just placeholders

---

## Empty States & Error Handling

### Empty States (When no data exists)

**Illustration + Message Pattern:**
- Friendly illustration (use Undraw or Humaaans style)
- Headline: "No transactions yet"
- Subtext: "Complete your first integration to see data here"
- CTA Button: "View Documentation" or "Create Test Transaction"

**Apply to:**
- Empty transactions table
- No webhooks configured
- No split rules created

---

### Error States

**Network Error:**
- Banner at top: "Connection lost. Retrying..." (with retry countdown)
- Retry button

**API Error:**
- Toast notification with error message
- "Contact Support" link if critical

**Form Validation Errors:**
- Inline errors below fields (red text + icon)
- Summary at top for multiple errors

---

## Dark Mode Toggle Behavior

- **Persistent:** Saved to localStorage
- **Icon:** Sun icon (light mode) / Moon icon (dark mode)
- **Transition:** Smooth color transitions (300ms ease)
- **Scope:** Affects entire application including modals and dropdowns

---

## Performance Considerations

- Lazy load charts (Recharts components)
- Virtual scrolling for large transaction tables (use `react-window`)
- Debounced search inputs
- Optimistic UI updates (show success before server confirmation)
- Image optimization (Next.js Image component)

---

## Final  Instructions

**Build all screens as separate components that can be navigated via tabs or a route switcher in the  preview.**

**Use ONLY:**
- Tailwind CSS for styling
- Shadcn UI components (Button, Card, Table, Modal, Input, Select, etc.)
- Lucide React icons
- Recharts for data visualization
- Next.js App Router conventions (if applicable)

**For dummy data, generate realistic examples:**
- Kenyan phone numbers (254XXXXXXXXX)
- KES currency amounts
- Timestamps using relative time (e.g., "2 hours ago")
- Sample API keys with proper format prefixes (pk_sandbox_, sk_live_)
- Checkout IDs following pattern: ws_CO[timestamp]

**Ensure:**
- All glassmorphism effects are properly applied with backdrop-blur
- Dark mode variants are complete for every component
- Hover states and transitions are smooth
- The #00c763 brand color is used strategically (CTAs, accents, success states)
- All navigation is functional via Next.js Link or router

**Output Requirements:**
- Organized file structure (components, pages, utils)
- TypeScript types for props
- Accessibility attributes included
- Comments explaining complex sections