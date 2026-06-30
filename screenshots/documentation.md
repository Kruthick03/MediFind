# MediFind Page & Visual Documentation Package

This document contains a structured presentation-ready guide matching the screenshot library saved under the `/screenshots` directory. It is formatted to be copied directly into a slide presentation for stakeholder review.

---

## Part 1: Screenshot Library Documentation

### 📂 Section 1: Public Website (`/screenshots/Public`)

#### 📸 01_Home.png
* **Page Name:** Public Landing Page
* **Purpose:** Acts as the primary entry point for patients to search for medicines, locate nearby pharmacies, and discover the core service value.
* **Main Features:** Hero search bar, proximity calculator highlights, featured medicines list, global footer navigation.
* **User Flow:** Guests visit `/` → search for a medicine → redirect to public search details.
* **Related APIs:** `GET /api/pharmacies`, `GET /api/medicines`
* **Role Access:** Public (Anonymous)
* **Description:** Clean, modern healthcare dark theme layout with dynamic pills and quick action shortcuts.

#### 📸 02_About.png
* **Page Name:** About Us Page
* **Purpose:** Introduces the MediFind mission, our technical focus on resolving medicine supply gaps in rural clinics, and team statements.
* **Main Features:** Vision card groups, values sections, system architecture description.
* **User Flow:** Guest clicks "About" in header → Navigates to `/about`.
* **Related APIs:** None (Static page)
* **Role Access:** Public (Anonymous)
* **Description:** Professional grid layout highlighting healthcare accessibility objectives.

#### 📸 03_Contact.png
* **Page Name:** Contact Desk Page
* **Purpose:** Enables guests and pharmacy owners to send feedback, request support, or report listing updates.
* **Main Features:** Input contact form, Google Maps iframe location wrapper, clinic support address cards.
* **User Flow:** Guest clicks "Contact" in header → Navigates to `/contact` → Submits message.
* **Related APIs:** `POST /api/contact` (Optional)
* **Role Access:** Public (Anonymous)
* **Description:** Features glassmorphism card groups with green accent markers.

#### 📸 04_FAQ.png
* **Page Name:** FAQ Accordion Page
* **Purpose:** Provides answers to common inquiries from patients and pharmacists regarding stock updates and verification delays.
* **Main Features:** Category filters, search accordion inputs, hover details.
* **User Flow:** Guest clicks "FAQ" → Navigates to `/faq` → Clicks on question to expand.
* **Related APIs:** None (Static page)
* **Role Access:** Public (Anonymous)
* **Description:** Centered layout using smooth details/summary hover transitions.

#### 📸 05_Doctor_Directory.png
* **Page Name:** Doctor Directory
* **Purpose:** Allows patients to browse local practitioners, clinics, and specialties.
* **Main Features:** Grid list of doctors, specialty filter tabs, locator card.
* **User Flow:** Guest clicks "Find Doctors" → Navigates to `/doctors`.
* **Related APIs:** `GET /api/doctors`
* **Role Access:** Public / Customer
* **Description:** Card layouts with clinic timings and active calling indicators.

#### 📸 06_Emergency_SOS.png
* **Page Name:** Emergency SOS Desk
* **Purpose:** Provides quick access to critical contact numbers and emergency pharmacies.
* **Main Features:** Direct call action buttons, proximity listings for 24-hour pharmacies.
* **User Flow:** User clicks "Emergency" → Navigates to `/emergency`.
* **Related APIs:** `GET /api/pharmacy/nearby` (filtered by 24h)
* **Role Access:** Public / Customer
* **Description:** Styled using danger-alert theme headers to convey urgency.

---

### 📂 Section 2: Authentication (`/screenshots/Auth`)

#### 📸 07_Login.png
* **Page Name:** Unified Sign In Portal
* **Purpose:** Authenticates users and redirects them to their respective dashboards based on role (Customer, Pharmacy Owner, Admin).
* **Main Features:** Single username/email field (Identifier input), password entry, Caps Lock warning alerts, session save checkboxes.
* **User Flow:** User enters identifier & password → system verifies credentials → redirects user to dashboard.
* **Related APIs:** `POST /api/auth/login`
* **Role Access:** Public (Anonymous)
* **Description:** Left-aligned illustration layout showing healthcare proximity tools. Fully standard dark-theme variables.

#### 📸 08_Register.png
* **Page Name:** Account Registration Form
* **Purpose:** Creates new customer or pharmacy owner profiles.
* **Main Features:** Account type selector tabs, email validation checks, password strength indicator, linked pharmacy dropdown.
* **User Flow:** User selects role tab → fills details → submits form.
* **Related APIs:** `POST /api/auth/register`, `GET /api/pharmacies`
* **Role Access:** Public (Anonymous)
* **Description:** Cohesive sign-up view with dynamic layouts for pharmacy association.

#### 📸 09_Forgot_Password.png
* **Page Name:** Account Security Hold / Forgot Password
* **Purpose:** Verifies email identity and dispatches secure password recovery packets.
* **Main Features:** Email input, zero-trust details panel, success status card with masked email (`kru*****@gmail.com`), 60s resend cooldown.
* **User Flow:** User requests reset → gets success card → can resend after cooldown.
* **Related APIs:** Mocked Security Dispatch
* **Role Access:** Public (Anonymous)
* **Description:** Redesigned premium layout with glassmorphic cards and green check success alerts.

---

### 📂 Section 3: Customer Module (`/screenshots/Customer`)

#### 📸 10_Customer_Dashboard.png
* **Page Name:** Patient Workspace
* **Purpose:** Main portal dashboard for logged-in patients.
* **Main Features:** Welcome banner, quick-search toolbar, recent search history list, favorites widgets.
* **User Flow:** User logs in → directed to `/customer/dashboard`.
* **Related APIs:** `GET /api/history`, `GET /api/favorites`
* **Role Access:** Customer (ROLE_USER)
* **Description:** Fully standardized dark theme view.

#### 📸 11_Customer_Search.png
* **Page Name:** Customer Medicine Search Panel
* **Purpose:** Primary search engine interface for finding local medicine availability.
* **Main Features:** Search input with location auto-fill, radius sliders, list view/map view toggle tabs.
* **User Flow:** User navigates to `/customer/search` → types name → slides radius.
* **Related APIs:** `GET /api/search`
* **Role Access:** Customer
* **Description:** Features map toggles with rounded corner cards.

#### 📸 12_Customer_Search_Results.png
* **Page Name:** Search Results View (With Error Alert)
* **Purpose:** Displays matching medicine variants and pharmacy stock levels.
* **Main Features:** Pharmacy listing with distance and availability tags.
* **User Flow:** User inputs search term → list results render.
* **Related APIs:** `GET /api/search`
* **Role Access:** Customer
* **Description:** Captured during the Paracetamol search test. Displays a rendering error alert which has been logged for correction (see Part 2).

#### 📸 13_Customer_Nearby_Pharmacies.png
* **Page Name:** Nearby Pharmacies Map
* **Purpose:** Visual geolocated map showing local clinic pharmacies matching proximity.
* **Main Features:** Google Maps API markers, radius overlay circles, pharmacy detail info-cards.
* **User Flow:** User clicks "Nearby Pharmacies" → browser requests current location → map renders markers.
* **Related APIs:** `GET /api/pharmacy/nearby`
* **Role Access:** Customer / Guest
* **Description:** Highlights active markers overlaying a Google Maps panel.

#### 📸 14_Customer_Profile.png
* **Page Name:** Patient Profile
* **Purpose:** Displays account contact details and history.
* **Main Features:** Personal details editing inputs, phone number confirmation badges.
* **User Flow:** User clicks profile menu → navigates to `/customer/profile`.
* **Related APIs:** `GET /api/auth/me`
* **Role Access:** Customer
* **Description:** Centered layout.

#### 📸 15_Customer_Settings.png
* **Page Name:** Patient Settings
* **Purpose:** Configures user dashboard preferences and accessibility.
* **Main Features:** Low Data Mode toggle, Rural Connectivity Mode toggle, Senior-friendly UI scale options.
* **User Flow:** User opens settings → toggles accessibility sliders.
* **Related APIs:** None (Saves to `localStorage`)
* **Role Access:** Customer
* **Description:** Clean option list using standard dark background switches.

---

### 📂 Section 4: Pharmacy Module (`/screenshots/Pharmacy`)

#### 📸 16_Pharmacy_Dashboard.png
* **Page Name:** Pharmacy Owner Workspace
* **Purpose:** High-level dashboard for pharmacy owners showing stock updates and verification history.
* **Main Features:** Statistics widget cards, verification progress bar, quick stock edit logs.
* **User Flow:** Owner logs in → redirects to `/pharmacy/dashboard`.
* **Related APIs:** `GET /api/pharmacies`
* **Role Access:** Pharmacy Owner (ROLE_PHARMACY_OWNER)
* **Description:** Modern grid overview layout.

#### 📸 17_Pharmacy_Inventory.png
* **Page Name:** Pharmacy Inventory Table
* **Purpose:** Regulates medicine inventory, listing variant batches, stock counts, and prices.
* **Main Features:** Add stock modal triggers, inline stock increment counters, item delete actions.
* **User Flow:** Owner clicks "Register Stock" → inputs details → updates table list.
* **Related APIs:** `GET /api/inventory`, `POST /api/inventory`, `DELETE /api/inventory`
* **Role Access:** Pharmacy Owner / Admin
* **Description:** Modern table layout with dark row backgrounds and border dividers.

---

### 📂 Section 5: Admin Module (`/screenshots/Admin`)

#### 📸 18_Admin_Dashboard.png
* **Page Name:** Admin Console Dashboard
* **Purpose:** Summary overview of the platform, user counts, pharmacy verifications, and system health status.
* **Main Features:** Activity charts, alert badges, direct action quick-cards.
* **User Flow:** Admin logs in → redirected to `/admin/dashboard`.
* **Related APIs:** Admin overview telemetry
* **Role Access:** Admin (ROLE_ADMIN)
* **Description:** Data-dense layout.

#### 📸 19_Admin_Users.png
* **Page Name:** Users List Management
* **Purpose:** Provides a centralized registry to manage and delete system accounts.
* **Main Features:** Role filter widgets, account user rows, created date fields, user delete triggers.
* **User Flow:** Admin navigates to `/admin/users` → inspects list.
* **Related APIs:** `GET /api/users`
* **Role Access:** Admin
* **Description:** Clean table list.

#### 📸 20_Admin_Medicines.png
* **Page Name:** Medicine Catalog Registry
* **Purpose:** Controls the master medicine database schema.
* **Main Features:** Add medicine schema forms, chemical compound inputs, variant list counts.
* **User Flow:** Admin clicks "Medicines" → modifies global product registry.
* **Related APIs:** `GET /api/medicines`, `POST /api/medicines`
* **Role Access:** Admin
* **Description:** Structured medicine master catalog interface.

#### 📸 21_Admin_Pharmacies.png
* **Page Name:** Pharmacy Registry Manager
* **Purpose:** Approves and manages verified pharmacy listings.
* **Main Features:** Owner linkage dropdowns, city filters, Verification status checkboxes.
* **User Flow:** Admin navigates to `/admin/pharmacies` → checks owner details.
* **Related APIs:** `GET /api/pharmacies`, `PUT /api/pharmacies/{id}`
* **Role Access:** Admin
* **Description:** Map and grid verification dashboard.

#### 📸 22_Admin_Reports.png
* **Page Name:** Admin System Reports
* **Purpose:** Exports inventory and reservation statistics for stakeholders.
* **Main Features:** Date range inputs, report category selectors, CSV/PDF export triggers.
* **User Flow:** Admin navigates to `/admin/reports` → selects filters → downloads file.
* **Related APIs:** `GET /api/admin/reports` (Optional stub)
* **Role Access:** Admin
* **Description:** Minimal options card view.

#### 📸 23_Admin_Analytics.png
* **Page Name:** Admin Performance Analytics
* **Purpose:** Displays line and bar charts tracking reservation rates.
* **Main Features:** Interactive chart canvas elements, timeline scale selections.
* **User Flow:** Admin clicks "Analytics" → inspects visual data charts.
* **Related APIs:** `GET /api/admin/telemetry`
* **Role Access:** Admin
* **Description:** Data visualizations using clean, dark theme charts.

#### 📸 24_Admin_Settings.png
* **Page Name:** System Server Configurations
* **Purpose:** Adjusts global system parameters and security policies.
* **Main Features:** Session timeout fields, backup frequency toggles, logging detail sliders.
* **User Flow:** Admin navigates to `/admin/settings` → updates parameters.
* **Related APIs:** None (Static layout config)
* **Role Access:** Admin
* **Description:** Structured form options list.

#### 📸 25_Admin_Doctors.png
* **Page Name:** Admin Doctor Directory Editor
* **Purpose:** Registers and manages doctors in the primary clinic registry.
* **Main Features:** Add Doctor modal inputs, specialty designations, hospital location maps.
* **User Flow:** Admin navigates to `/admin/doctors` → edits doctor credentials.
* **Related APIs:** `GET /api/doctors`, `POST /api/doctors`
* **Role Access:** Admin
* **Description:** Registry table view with clinic schedule details.

#### 📸 26_Admin_Notifications.png
* **Page Name:** Platform Notifications Hub
* **Purpose:** Broadcasts critical system alerts or safety notices to pharmacy owners and customers.
* **Main Features:** Rich text announcers, role-scoped recipient list selectors.
* **User Flow:** Admin writes notice → selects "Pharmacy Owners" → clicks Broadcast.
* **Related APIs:** `POST /api/notifications`
* **Role Access:** Admin
* **Description:** Clear option checkboxes.

#### 📸 27_Admin_Activity_Logs.png
* **Page Name:** Admin Security Audit Logs
* **Purpose:** Audits login activity, pharmacy updates, and database actions.
* **Main Features:** Timestamp grids, actor details, event descriptors, CSV export actions.
* **User Flow:** Admin opens `/admin/activity-logs` → inspects event logs.
* **Related APIs:** `GET /api/inventory/logs`
* **Role Access:** Admin
* **Description:** Compact logging table.

---

### 📂 Section 6: Other (`/screenshots/Other`)

#### 📸 28_Empty_State.png
* **Page Name:** Generic Empty State View
* **Purpose:** Clean visual fallback shown when search results or inventories return zero records.
* **Main Features:** Decorative illustrations, context-sensitive action prompts.
* **User Flow:** User searches a non-existent medicine → view displays empty placeholder.
* **Related APIs:** None
* **Role Access:** Public / Customer
* **Description:** Centered layout using modern iconography.

---

## Part 2: Review Readiness & QA Report

Before the final review presentation, we audited every single view to check for layout issues, JS warnings, or broken UI elements. Below is the list of findings that must be corrected:

### ⚠️ Pages Requiring Attention

1. **Customer Search Results Page (`12_Customer_Search_Results.png`)**
   * **Issue:** React rendering crash (white screen of death) during active search operations.
   * **Error Trace:** `TypeError: Cannot read properties of undefined (reading 'toFixed')` at `MedicineCard.jsx:676`.
   * **Impact:** High. Prevents customers from viewing pharmacy lists for specific search results.
   * **Recommendation:** Wrap numerical operations in defensive checks (e.g. `(price || 0).toFixed(2)`).

2. **Google Maps Component**
   * **Issue:** Geolocation requests are blocked or fallback coordinate bounds are restricted. 
   * **Impact:** Medium. Pharmacy locator map fails to pin current user location reliably.
   * **Recommendation:** Ensure active API keys and billing parameters are bound, and implement navigator geolocations fallback.
