# V1 Product & Technical Specification: Merchant Churn Dashboard

This document defines the scope, assumptions, schema, and business logic for the first version (V1) of the Merchant Churn Risk Dashboard. The goal is to provide a clear roadmap for engineering before writing any code.

---

## 1. Objective
Build an internal dashboard for customer success and product operations to identify merchants using Swym apps (e.g., Wishlist Plus, Back in Stock Alerts) who are at risk of churning. The dashboard will:
1. Categorize merchants by churn risk level (Low, Medium, High).
2. Highlight specific churn signals triggering the classification.
3. Recommend a targeted, contextual "Next Best Action" for each at-risk merchant to drive retention.

---

## 2. Assumptions
To build a realistic product without premature complexity, we make the following assumptions for V1:
* **Definition of Churn**: Churn is defined as either **uninstalling the app** (paid or free), **downgrading from a paid plan to a free plan**, or **prolonged inactivity** (app installed but not rendering/zero shopper engagement).
* **E-Commerce Context**: The merchant operates an online store (e.g., Shopify, BigCommerce) using Swym's widgets.
* **Deterministic Rules**: We will use a rule-based heuristic engine for risk levels rather than predictive machine learning models. Rule-based engines are faster to debug, interpret, and launch for V1.
* **Data Refresh Rate**: Data is updated daily. Shopper interaction metrics are aggregated on a rolling 30-day and 7-day basis.
* **Target Audience**: Customer Success Managers (CSMs) and Support Agents who will use this tool daily to triage outreach.

---

## 3. Merchant Record Schema
Below is the data model representing a single merchant in the system, along with the product rationale for each field.

| Field Name | Data Type | Example Value | Why It Matters (Product Rationale) |
| :--- | :--- | :--- | :--- |
| `merchant_id` | String | `merch_90210` | Unique identifier to reference the merchant. |
| `store_name` | String | `Neon Threads` | Display name for the UI so CSMs can identify stores instantly. |
| `domain` | String | `neon-threads.myshopify.com` | Store URL; useful to inspect live widgets or check theme code. |
| `plan_name` | Enum | `Pro`, `Starter`, `Free`, `Enterprise` | Determines plan tier. Churn impact varies greatly across tiers. |
| `mrr` | Float | `99.00` | Monthly Recurring Revenue. Directly determines financial prioritization. |
| `install_date` | Date/ISO | `2026-01-15` | Used to calculate tenure. New installs (<30 days) churn for different reasons (bad onboarding) than old installs (product fatigue). |
| `last_login_date` | Date/ISO | `2026-07-10` | Activity indicator. High-risk if the merchant hasn't checked their Swym dashboard in weeks. |
| `widget_loads_30d` | Integer | `154000` | Volume metric. Represents how many times shoppers saw the Swym buttons. If 0, the app is disabled or broken on the site. |
| `widget_clicks_30d` | Integer | `4500` | Engagement metric. Measures shopper actions (e.g., clicks on "Add to Wishlist"). |
| `widget_clicks_7d_delta`| Float | `-0.45` | The WoW (Week-over-Week) change in shopper clicks. A sudden drop indicates a site redesign error or traffic crash. |
| `open_tickets_count` | Integer | `2` | Number of unresolved support tickets. Technical friction is a primary driver of uninstalls. |
| `billing_status` | Enum | `active`, `past_due`, `frozen` | Financial health indicator. `past_due` means involuntary churn is imminent. |
| `avg_widget_latency_ms`| Integer | `180` | Performance metric. If the widget is loading slowly (>500ms), it hurts store SEO/UX, driving the merchant to uninstall. |

---

## 4. Churn Signals & Reasoning
Rather than looking at risk as a black box, the dashboard must show *why* a merchant is flagged. We identify five primary churn signals:

1. **Involuntary Churn Hazard (Billing)**
   * *Signal*: `billing_status` = `past_due` or `frozen`.
   * *Reasoning*: A credit card failed. This is immediate, low-hanging churn that can often be resolved with simple reminders.
2. **Onboarding Friction (Silent Uninstall Risk)**
   * *Signal*: `tenure` < 30 days AND `widget_clicks_30d` = 0.
   * *Reasoning*: The merchant installed the app but never got it working or didn't configure their theme. They are highly likely to clean up their app list and uninstall.
3. **Product Disengagement (Idle State)**
   * *Signal*: `last_login_date` > 30 days ago.
   * *Reasoning*: The merchant is no longer looking at analytics, configuring widgets, or interacting with Swym, indicating they've forgotten the value it provides.
4. **Technical Breakage / Performance Issue**
   * *Signal*: `widget_loads_30d` > 0 AND `widget_clicks_7d_delta` < -0.75 (75% drop).
   * *Reasoning*: A massive drop in clicks relative to loads almost always indicates a code update or theme migration broke the Swym button layout.
5. **Customer Frustration**
   * *Signal*: `open_tickets_count` >= 2 AND longest open ticket age > 3 days.
   * *Reasoning*: The merchant has multiple active complaints and is waiting too long for a resolution. Frustration leads directly to app uninstallation.

---

## 5. Churn Risk Logic (Low/Medium/High)
We define the categorization rules based on the signals above:

```
IF billing_status is 'past_due' OR 'frozen' THEN
    Risk = HIGH (Signal: Billing Failure)
ELSE IF (widget_loads_30d > 0 AND widget_clicks_7d_delta < -0.75) THEN
    Risk = HIGH (Signal: Technical Breakage)
ELSE IF (tenure < 30 days AND widget_clicks_30d == 0) THEN
    Risk = HIGH (Signal: Unsuccessful Onboarding)
ELSE IF (open_tickets_count >= 2) THEN
    Risk = HIGH (Signal: Active Support Escalation)

ELSE IF (last_login_date is between 15 and 30 days ago) OR 
        (widget_clicks_7d_delta is between -0.30 and -0.75) OR
        (open_tickets_count == 1) THEN
    Risk = MEDIUM (Signal: Mild Disengagement or Minor Issue)

ELSE
    Risk = LOW (Healthy account status)
```

---

## 6. Recommended Actions (Next Best Action)
For each flagged merchant, the system recommends a specific action. This removes cognitive load for the CSM.

* **Action 1: Trigger Support Outreach (Tech Optimization)**
  * *When*: Triggered by *Technical Breakage* or *Active Support Escalation*.
  * *Action in Dashboard*: A button labeled "Email Merchant Diagnostic Report" that pre-drafts an email detailing the detected drop in clicks/latency and offers immediate fix options.
* **Action 2: Schedule Onboarding Assistance**
  * *When*: Triggered by *Unsuccessful Onboarding*.
  * *Action in Dashboard*: A button labeled "Invite to Onboarding Review" which generates a calendar invite link to walk them through setup.
* **Action 3: Trigger Automated Billing Notice**
  * *When*: Triggered by *Billing Failure*.
  * *Action in Dashboard*: A button labeled "Send Urgent Payment Link" to prompt the merchant to update their payment details before service suspension.
* **Action 4: Share Value / Report Summary**
  * *When*: Triggered by *Product Disengagement*.
  * *Action in Dashboard*: A button labeled "Send Monthly Performance Summary" showing the revenue/leads Swym generated for them to remind them of the app's ROI.
* **Action 5: Monitor and Upsell (For Low Risk)**
  * *When*: Low risk, high engagement.
  * *Action in Dashboard*: A button labeled "Suggest Plan Upgrade" if they are reaching their current plan's usage limits.

---

## 7. Data Storage Choice
For V1, we will store our merchant data in a **Local JSON File (`merchants.json`)** or a **SQLite database**.

* **Selected Option for V1**: **Local JSON File**
  * *Why*:
    1. **Speed & Zero Setup**: No local database engine installation required, making it highly portable for the user's grading environment.
    2. **Readable & Seedable**: The mock data can be written by hand or generated via script and easily inspected directly in the editor.
    3. **Sufficient for V1 Scale**: A dashboard with 50-100 merchants operates fully in-memory, making JSON-to-object loading extremely fast.
  * *Format*: An array of JSON objects matching the schema defined in Section 3.

---

## 8. Edge Cases & V1 Mitigation
* **Seasonality / BFCM**: High traffic stores will show a natural WoW drop of 50-80% immediately after Black Friday/Cyber Monday.
  * *Mitigation for V1*: We will document this limitation and add a toggle button to "Exclude WoW drops during major sale weeks."
* **Paused Stores**: Merchants sometimes pause their Shopify store (e.g., during summer/vacation).
  * *Mitigation for V1*: Mark stores with 0 widget loads AND 0 page views as "Store Paused" rather than "At Risk" if billing is still active.
* **Trial Period vs Paid**: A merchant on a free trial showing low activity shouldn't be treated with the same urgency as a $500 MRR Enterprise merchant.
  * *Mitigation for V1*: Sort the churn dashboard primarily by **MRR (highest first)** within each risk level so the most valuable accounts get resolved first.

---

## 9. Scope for V1 Implementation
To deliver a high-quality, polished, and functional prototype, we define the following boundaries:

### In Scope
1. **Interactive Dashboard UI**:
   * Modern dark/light premium theme with clear cards showing global KPIs (Total at Risk MRR, count of High Risk merchants, average latency).
   * Filter/Sort panel: Filter by Risk (High/Med/Low), Plan (Free/Paid/Enterprise), and Search by store name. Sort by MRR, risk level, or ticket count.
   * Merchant list with visual risk badges, triggered signals, MRR, and the "Next Best Action" button.
2. **Merchant Detail Modal**:
   * Clicking a merchant opens a slide-over or modal with detailed charts (e.g., visual 30-day click trends, technical performance scores).
   * Full list of triggered signals with explanatory tooltips.
   * Interactive "Next Best Action" simulator (e.g., shows the draft email/notification that would be sent, and allows clicking "Send/Resolve" which dynamically updates the merchant's status in the list).
3. **Data Seeding Script**:
   * A script to generate 20-30 realistic mock merchants, representing distinct archetypes (the "Dying Enterprise Store," the "Card Declined Store," the "Struggling New Install," the "Healthy Champion Store").

### Out of Scope
* Integration with real Shopify API / webhooks.
* Real email sending via SendGrid/Mailchimp.
* Real authentication/login for dashboard users (CSMs).
* Write-backs to actual support platforms (Zendesk/Freshdesk).
