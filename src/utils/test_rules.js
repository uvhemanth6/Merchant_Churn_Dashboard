import { evaluateMerchant } from './rules.js';
import { readFileSync } from 'fs';

// Safely load the JSON file using Node fs module
const merchants = JSON.parse(
  readFileSync(new URL('../data/merchants.json', import.meta.url), 'utf-8')
);

// Define expected outcomes for key test profiles to validate rules integrity
const TEST_CASES = [
  {
    id: "merch_001",
    name: "Aura Cosmetics (Healthy Enterprise)",
    expectedRisk: "LOW",
    expectedSignals: []
  },
  {
    id: "merch_003",
    name: "Retro Threads (Billing Past Due)",
    expectedRisk: "HIGH",
    expectedSignals: ["Billing Past Due"]
  },
  {
    id: "merch_004",
    name: "Urban Furniture (Account Frozen)",
    expectedRisk: "HIGH",
    expectedSignals: ["Account Frozen"]
  },
  {
    id: "merch_005",
    name: "Luxe Timepieces (Failed Onboarding)",
    expectedRisk: "HIGH",
    expectedSignals: ["Unsuccessful Onboarding (0 widget activity in first 30 days)"]
  },
  {
    id: "merch_007",
    name: "Velocity Sneakers (Broken Widget)",
    expectedRisk: "HIGH",
    expectedSignals: ["Technical Widget Breakage (Delta Clicks <= -75%)"]
  },
  {
    id: "merch_008",
    name: "Zen Aromas (High Latency)",
    expectedRisk: "MEDIUM",
    expectedSignals: ["High Load Latency (820ms)"]
  },
  {
    id: "merch_009",
    name: "Craft Coffee Co. (Dormant Paid Store)",
    expectedRisk: "MEDIUM",
    expectedSignals: ["Severe Disengagement (No login > 30 days)"]
  },
  {
    id: "merch_011",
    name: "Urban Cycle (Support Ticket Escalation)",
    expectedRisk: "HIGH",
    expectedSignals: ["Active Support Escalation (3 open tickets)"]
  },
  {
    id: "merch_016",
    name: "Timber Craft Furniture (Store Paused)",
    expectedRisk: "LOW",
    expectedSignals: ["Store Paused"]
  }
];

let failedTestsCount = 0;

console.log("=========================================");
console.log("RUNNING CHURN RULES VALIDATION TESTS");
console.log("=========================================\n");

TEST_CASES.forEach((tc) => {
  const merchant = merchants.find(m => m.merchant_id === tc.id);
  if (!merchant) {
    console.error(`ERROR: Merchant with ID ${tc.id} not found in database.`);
    failedTestsCount++;
    return;
  }

  const result = evaluateMerchant(merchant);
  
  const riskMatches = result.riskLevel === tc.expectedRisk;
  
  // Check signals
  const signalsMatch = tc.expectedSignals.every(sig => result.signals.includes(sig)) &&
                       result.signals.length === tc.expectedSignals.length;

  if (riskMatches && signalsMatch) {
    console.log(`[PASS] ${tc.name}`);
    console.log(`       Risk: ${result.riskLevel} | Action: ${result.nextAction.label}`);
    console.log(`       Signals: [${result.signals.join(', ') || 'None'}]`);
  } else {
    console.log(`[FAIL] ${tc.name}`);
    console.log(`       Expected Risk: ${tc.expectedRisk}, Got: ${result.riskLevel}`);
    console.log(`       Expected Signals: [${tc.expectedSignals.join(', ')}]`);
    console.log(`       Got Signals:      [${result.signals.join(', ')}]`);
    console.log(`       Next Best Action: ${result.nextAction.label} (${result.nextAction.type})`);
    failedTestsCount++;
  }
  console.log("-----------------------------------------");
});

console.log(`\nValidation complete. Failed tests: ${failedTestsCount}`);
if (failedTestsCount > 0) {
  process.exit(1);
} else {
  console.log("All tests passed successfully!");
  process.exit(0);
}
