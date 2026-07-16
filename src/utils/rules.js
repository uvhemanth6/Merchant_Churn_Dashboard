/**
 * Swym Churn Risk Evaluation Engine
 * 
 * This file contains the pure logic for determining a merchant's churn risk,
 * the specific signal flags triggered, and the recommended Next Best Action.
 * By keeping this logic separate from the React UI, we can easily test and reuse it.
 */

// Default reference date aligning with our mock dataset timestamps (July 16, 2026)
const DEFAULT_REFERENCE_DATE = '2026-07-16T20:00:00Z';

/**
 * Calculates the difference in days between two dates.
 */
export function getDaysBetween(date1, date2) {
  if (!date1 || !date2) return 0;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 0;
  const diffTime = Math.abs(d2 - d1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Evaluates a merchant record and returns their risk profile.
 * 
 * @param {Object} merchant The merchant record
 * @param {String} [referenceDateStr] Optional custom reference date for testing tenure and login history
 * @returns {Object} { riskLevel: 'HIGH'|'MEDIUM'|'LOW', signals: string[], nextAction: Object }
 */
export function evaluateMerchant(merchant, referenceDateStr = DEFAULT_REFERENCE_DATE) {
  const referenceDate = new Date(referenceDateStr);
  
  // Calculate tenure (days since install)
  const tenureDays = getDaysBetween(merchant.install_date, referenceDate);
  
  // Calculate days since last login
  const daysSinceLastLogin = getDaysBetween(merchant.last_login_date, referenceDate);

  const signals = [];
  let riskLevel = 'LOW';
  
  // --- SIGNAL CHECKING ---

  // 1. Billing Status (High Priority - Involuntary Churn)
  const hasBillingFailure = merchant.billing_status === 'past_due' || merchant.billing_status === 'frozen';
  if (hasBillingFailure) {
    signals.push(merchant.billing_status === 'past_due' ? 'Billing Past Due' : 'Account Frozen');
  }

  // 2. Store Paused Edge Case
  // If the store is older than 30 days, has active billing, but 0 widget loads/clicks, they likely paused their Shopify store.
  const isStorePaused = tenureDays > 30 && merchant.widget_loads_30d === 0 && merchant.widget_clicks_30d === 0 && merchant.billing_status === 'active';
  if (isStorePaused) {
    signals.push('Store Paused');
  }

  // 3. Technical widget breakage
  // We look for stores that have widget loads but extremely low / crashed shopper clicks.
  // A drop of 75% or greater week-over-week is a high risk indicator.
  const hasTechnicalBreakage = merchant.widget_loads_30d > 0 && merchant.widget_clicks_7d_delta <= -0.75;
  if (hasTechnicalBreakage && !isStorePaused) {
    signals.push('Technical Widget Breakage (Delta Clicks <= -75%)');
  }

  // 4. Onboarding Friction / Unsuccessful setup
  // Merchant installed the app within the last 30 days but has recorded 0 widget clicks.
  const hasOnboardingFriction = tenureDays <= 30 && merchant.widget_clicks_30d === 0 && merchant.widget_loads_30d === 0;
  if (hasOnboardingFriction) {
    signals.push('Unsuccessful Onboarding (0 widget activity in first 30 days)');
  }

  // 5. Heavy support escalation
  // Merchants with multiple unresolved support tickets
  const hasSupportEscalation = merchant.open_tickets_count >= 2;
  if (hasSupportEscalation) {
    signals.push(`Active Support Escalation (${merchant.open_tickets_count} open tickets)`);
  }

  // 6. Mild Disengagement
  // No dashboard activity in 15-30 days, or a steady decline in clicks (-30% to -75% WoW)
  // Suppressed if there is a billing failure, technical breakage, onboarding friction, or store is paused.
  const isMildlyDisengaged = !hasBillingFailure && !hasTechnicalBreakage && !hasOnboardingFriction && !isStorePaused &&
                             ((daysSinceLastLogin > 14 && daysSinceLastLogin <= 30) ||
                             (merchant.widget_clicks_7d_delta <= -0.30 && merchant.widget_clicks_7d_delta > -0.75));
  if (isMildlyDisengaged) {
    signals.push('Mild Disengagement / Traffic Decline');
  }

  // 7. Severe Disengagement
  // No dashboard login in over 30 days
  // Suppressed if onboarding friction, billing failure, or store paused exists.
  const isSeverelyDisengaged = !hasOnboardingFriction && !hasBillingFailure && !isStorePaused && daysSinceLastLogin > 30;
  if (isSeverelyDisengaged) {
    signals.push('Severe Disengagement (No login > 30 days)');
  }

  // 8. Performance Latency
  // Widgets load slow, causing potential UX issues
  const hasHighLatency = merchant.avg_widget_latency_ms >= 500;
  if (hasHighLatency && !isStorePaused) {
    signals.push(`High Load Latency (${merchant.avg_widget_latency_ms}ms)`);
  }

  // 9. Single Ticket Issue (Medium Alert)
  const hasSingleTicket = merchant.open_tickets_count === 1;
  if (hasSingleTicket) {
    signals.push('Open Support Ticket');
  }

  // --- RISK LEVEL DETERMINATION ---
  
  if (hasBillingFailure || hasTechnicalBreakage || hasOnboardingFriction || hasSupportEscalation) {
    riskLevel = 'HIGH';
  } else if ((isMildlyDisengaged || isSeverelyDisengaged || hasHighLatency || hasSingleTicket) && !isStorePaused) {
    riskLevel = 'MEDIUM';
  } else {
    riskLevel = 'LOW';
  }

  // --- NEXT BEST ACTION RECOMMENDATION ---
  let nextAction = {
    type: 'MONITOR',
    label: 'Monitor Account',
    description: 'Account is healthy. Standard automated analytics reports are being delivered.'
  };

  if (hasBillingFailure) {
    nextAction = {
      type: 'BILLING_OUTREACH',
      label: 'Send Billing Alert',
      description: `Payment failed. Prompt merchant to update credit card for ${merchant.store_name} to prevent service interruption.`
    };
  } else if (isStorePaused) {
    nextAction = {
      type: 'REACTIVATION_OUTREACH',
      label: 'Send Reactivation Check-in',
      description: `Store appears paused (0 widget loads/clicks). Send a check-in message to see if they need help resuming.`
    };
  } else if (hasTechnicalBreakage || hasHighLatency) {
    nextAction = {
      type: 'TECH_OUTREACH',
      label: 'Schedule Technical Review',
      description: `Send automated diagnostic log. Widget is failing or loading slowly (${merchant.avg_widget_latency_ms}ms) on ${merchant.domain}.`
    };
  } else if (hasOnboardingFriction) {
    nextAction = {
      type: 'ONBOARDING_HELP',
      label: 'Offer Onboarding Call',
      description: `Merchant installed the app ${tenureDays} days ago but widget hasn't run. Invite them to a live setup session.`
    };
  } else if (hasSupportEscalation || hasSingleTicket) {
    nextAction = {
      type: 'SUPPORT_WARP',
      label: 'Escalate Support Ticket',
      description: `Prioritize open support ticket in helpdesk and notify the assigned engineer.`
    };
  } else if (isSeverelyDisengaged || isMildlyDisengaged) {
    nextAction = {
      type: 'VALUE_REMINDER',
      label: 'Send Value Summary',
      description: `Email active engagement stats showing Swym's contribution to their store to remind them of the ROI.`
    };
  } else if (merchant.plan_name === 'Starter' && merchant.widget_loads_30d > 100000) {
    // Upsell hook: starter plan but close to or over typical usage thresholds
    nextAction = {
      type: 'UPSELL',
      label: 'Pitch Pro Plan Upgrade',
      description: `Merchant has high usage (${merchant.widget_loads_30d.toLocaleString()} loads/mo). Pitch Pro Plan for advanced triggers.`
    };
  }

  return {
    riskLevel,
    signals,
    nextAction
  };
}
