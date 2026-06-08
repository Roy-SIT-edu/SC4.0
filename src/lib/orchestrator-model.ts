export type StrategyMode = "fastest" | "fefo" | "balanced";

export type ScenarioControls = {
  urgencyLevel: number;
  pickerAvailability: number;
  coldRoomCongestion: number;
  orderVolume: number;
  slaDeadlinePressure: number;
  temperatureDeviationRisk: number;
};

export type RiskScores = {
  fefo: number;
  coldChain: number;
  sla: number;
  picker: number;
  expiry: number;
  confidence: number;
  overall: number;
};

export type RiskStatus =
  | "Low"
  | "Moderate"
  | "Elevated"
  | "High"
  | "Critical"
  | "Good"
  | "Watch";

export type TrendDirection = "up" | "down" | "flat";

export type RiskCard = {
  id: keyof RiskScores;
  label: string;
  score: number;
  status: RiskStatus;
  explanation: string;
  trend: TrendDirection;
  trendValue: number;
  positiveWhenHigh?: boolean;
};

export type AgentRecommendation = {
  prompt: string;
  operationalDiagnosis: string;
  fefoImpact: string;
  coldChainRisk: string;
  slaRisk: string;
  recommendedAction: string;
  rejectedAlternatives: string[];
  assumptions: string[];
  confidenceScore: number;
  humanApprovalWarning: string;
  humanApprovalRequired: true;
  provider?: "openai" | "deterministic";
  fallbackReason?: string;
};

export type ActionOutputs = {
  warehouseInstruction: string;
  supervisorApprovalNote: string;
  customerUpdateMessage: string;
  sourceScenario: string;
  sourceMode: StrategyMode;
  generatedAt: string;
  dataQualityLabel: string;
  decisionSource: string;
};

export type AuditEntry = {
  id: string;
  timestamp: string;
  scenarioName: string;
  riskScores: RiskScores;
  recommendationMode: StrategyMode;
  recommendedAction: string;
  humanApprovalRequired: boolean;
  approvalStatus: string;
  dataQualityLabel: string;
  decisionSource: string;
};

export const DEFAULT_PROMPT =
  "If we prioritise the urgent biologics shipment for Changi Cargo, how does it affect FEFO fulfilment for remaining SKUs?";

export const defaultControls: ScenarioControls = {
  urgencyLevel: 62,
  pickerAvailability: 72,
  coldRoomCongestion: 44,
  orderVolume: 58,
  slaDeadlinePressure: 66,
  temperatureDeviationRisk: 28,
};

export const demoControls: ScenarioControls = {
  urgencyLevel: 92,
  pickerAvailability: 46,
  coldRoomCongestion: 74,
  orderVolume: 78,
  slaDeadlinePressure: 90,
  temperatureDeviationRisk: 58,
};

export const strategyLabels: Record<StrategyMode, string> = {
  fastest: "Fastest fulfilment",
  fefo: "Lowest FEFO risk",
  balanced: "Balanced cold-chain plan",
};

export const scenarioControlConfig: Array<{
  key: keyof ScenarioControls;
  label: string;
  lowLabel: string;
  highLabel: string;
}> = [
  {
    key: "urgencyLevel",
    label: "Urgency level",
    lowLabel: "Routine",
    highLabel: "Critical",
  },
  {
    key: "pickerAvailability",
    label: "Picker availability",
    lowLabel: "Constrained",
    highLabel: "Available",
  },
  {
    key: "coldRoomCongestion",
    label: "Cold-room congestion",
    lowLabel: "Open",
    highLabel: "Saturated",
  },
  {
    key: "orderVolume",
    label: "Order volume",
    lowLabel: "Light",
    highLabel: "Peak",
  },
  {
    key: "slaDeadlinePressure",
    label: "SLA deadline pressure",
    lowLabel: "Normal",
    highLabel: "Compressed",
  },
  {
    key: "temperatureDeviationRisk",
    label: "Temperature deviation risk",
    lowLabel: "Stable",
    highLabel: "Volatile",
  },
];

const modeAdjustments: Record<
  StrategyMode,
  Pick<RiskScores, "fefo" | "coldChain" | "sla" | "picker" | "expiry" | "confidence">
> = {
  fastest: {
    fefo: 14,
    coldChain: 8,
    sla: -18,
    picker: 10,
    expiry: 9,
    confidence: -4,
  },
  fefo: {
    fefo: -18,
    coldChain: -4,
    sla: 10,
    picker: 2,
    expiry: -16,
    confidence: 1,
  },
  balanced: {
    fefo: -8,
    coldChain: -7,
    sla: -7,
    picker: -3,
    expiry: -6,
    confidence: 5,
  },
};

export function clampScore(value: number) {
  return Math.round(Math.min(100, Math.max(0, value)));
}

export function calculateRiskScores(
  controls: ScenarioControls,
  mode: StrategyMode,
): RiskScores {
  const pickerConstraint = 100 - controls.pickerAvailability;
  const modeAdjustment = modeAdjustments[mode];

  const fefo = clampScore(
    18 +
      controls.urgencyLevel * 0.18 +
      pickerConstraint * 0.24 +
      controls.coldRoomCongestion * 0.22 +
      controls.orderVolume * 0.14 +
      controls.temperatureDeviationRisk * 0.05 +
      modeAdjustment.fefo,
  );

  const coldChain = clampScore(
    12 +
      controls.coldRoomCongestion * 0.25 +
      controls.temperatureDeviationRisk * 0.45 +
      controls.urgencyLevel * 0.08 +
      pickerConstraint * 0.08 +
      modeAdjustment.coldChain,
  );

  const sla = clampScore(
    20 +
      controls.slaDeadlinePressure * 0.46 +
      controls.orderVolume * 0.16 +
      pickerConstraint * 0.16 -
      controls.urgencyLevel * 0.12 +
      modeAdjustment.sla,
  );

  const picker = clampScore(
    10 +
      pickerConstraint * 0.45 +
      controls.orderVolume * 0.25 +
      controls.urgencyLevel * 0.15 +
      controls.coldRoomCongestion * 0.08 +
      modeAdjustment.picker,
  );

  const expiry = clampScore(
    18 +
      controls.orderVolume * 0.13 +
      controls.urgencyLevel * 0.16 +
      pickerConstraint * 0.13 +
      controls.coldRoomCongestion * 0.12 +
      modeAdjustment.expiry,
  );

  const confidence = clampScore(
    88 -
      controls.temperatureDeviationRisk * 0.08 -
      controls.coldRoomCongestion * 0.04 -
      Math.max(fefo, coldChain, sla) * 0.04 +
      modeAdjustment.confidence,
  );

  const overall = clampScore(
    fefo * 0.24 +
      coldChain * 0.18 +
      sla * 0.22 +
      picker * 0.14 +
      expiry * 0.16 +
      (100 - confidence) * 0.06,
  );

  return {
    fefo,
    coldChain,
    sla,
    picker,
    expiry,
    confidence,
    overall,
  };
}

export function riskStatus(score: number): RiskStatus {
  if (score >= 85) return "Critical";
  if (score >= 70) return "High";
  if (score >= 55) return "Elevated";
  if (score >= 35) return "Moderate";
  return "Low";
}

export function confidenceStatus(score: number): RiskStatus {
  if (score >= 85) return "Good";
  if (score >= 72) return "Moderate";
  if (score >= 60) return "Watch";
  return "Low";
}

function trend(current: number, baseline: number): TrendDirection {
  const delta = current - baseline;
  if (Math.abs(delta) < 3) return "flat";
  return delta > 0 ? "up" : "down";
}

function riskPhrase(score: number, low: string, medium: string, high: string) {
  if (score >= 70) return high;
  if (score >= 50) return medium;
  return low;
}

export function buildRiskCards(
  scores: RiskScores,
  controls: ScenarioControls,
  mode: StrategyMode,
  baseline: RiskScores = calculateRiskScores(defaultControls, "balanced"),
): RiskCard[] {
  return [
    {
      id: "fefo",
      label: "FEFO Breach Risk",
      score: scores.fefo,
      status: riskStatus(scores.fefo),
      explanation: riskPhrase(
        scores.fefo,
        "FEFO waves remain protected for BIO-118 and VAC-44.",
        "Urgent release compresses FEFO sequencing for remaining cold-room SKUs.",
        "Amber FEFO SKUs require a protected pick wave before the hot shipment consumes capacity.",
      ),
      trend: trend(scores.fefo, baseline.fefo),
      trendValue: scores.fefo - baseline.fefo,
    },
    {
      id: "coldChain",
      label: "Cold-Chain Risk",
      score: scores.coldChain,
      status: riskStatus(scores.coldChain),
      explanation: riskPhrase(
        scores.coldChain,
        "Temperature exposure is within normal handling tolerance.",
        "Congestion and deviation risk require tighter staging windows.",
        "Limit door-open time and use priority packing to protect the 2-8C excursion budget.",
      ),
      trend: trend(scores.coldChain, baseline.coldChain),
      trendValue: scores.coldChain - baseline.coldChain,
    },
    {
      id: "sla",
      label: "SLA Delay Risk",
      score: scores.sla,
      status: riskStatus(scores.sla),
      explanation:
        mode === "fastest"
          ? "Fastest fulfilment improves Changi cut-off protection."
          : riskPhrase(
              scores.sla,
              "Dispatch timing has enough buffer for Changi Cargo release.",
              "SLA pressure is visible but recoverable with dock reservation.",
              "Changi cut-off is at risk unless the priority lane receives controlled capacity.",
            ),
      trend: trend(scores.sla, baseline.sla),
      trendValue: scores.sla - baseline.sla,
    },
    {
      id: "picker",
      label: "Picker Workload",
      score: scores.picker,
      status: riskStatus(scores.picker),
      explanation:
        controls.pickerAvailability < 50
          ? "Reduced picker availability is the main execution constraint."
          : "Picker pool can absorb the plan if waves are sequenced cleanly.",
      trend: trend(scores.picker, baseline.picker),
      trendValue: scores.picker - baseline.picker,
    },
    {
      id: "expiry",
      label: "Inventory Expiry Risk",
      score: scores.expiry,
      status: riskStatus(scores.expiry),
      explanation: riskPhrase(
        scores.expiry,
        "Expiry exposure is controlled by normal FEFO release.",
        "Remaining SKUs need expiry review after the urgent biologics wave.",
        "Short-dated SKUs should be locked into the next wave to avoid avoidable obsolescence.",
      ),
      trend: trend(scores.expiry, baseline.expiry),
      trendValue: scores.expiry - baseline.expiry,
    },
    {
      id: "confidence",
      label: "Confidence Score",
      score: scores.confidence,
      status: confidenceStatus(scores.confidence),
      explanation:
        scores.confidence >= 80
          ? "Recommendation confidence is high for simulated planning data."
          : "Confidence is limited by elevated temperature or congestion assumptions.",
      trend: trend(scores.confidence, baseline.confidence),
      trendValue: scores.confidence - baseline.confidence,
      positiveWhenHigh: true,
    },
  ];
}

export function generateAgentRecommendation(
  controls: ScenarioControls,
  mode: StrategyMode,
  prompt = DEFAULT_PROMPT,
): AgentRecommendation {
  const scores = calculateRiskScores(controls, mode);
  const hotWave = controls.urgencyLevel >= 80 || controls.slaDeadlinePressure >= 80;
  const constrainedPickers = controls.pickerAvailability < 55;
  const highFefo = scores.fefo >= 70;
  const highCold = scores.coldChain >= 70;
  const highSla = scores.sla >= 70;

  const operationalDiagnosis = hotWave
    ? `The Changi biologics shipment is a legitimate hot-wave candidate, but execution capacity is constrained by ${constrainedPickers ? "reduced picker availability" : "active cold-room flow pressure"} and ${controls.coldRoomCongestion}% cold-room congestion.`
    : `The urgent shipment can be absorbed without a full hot-wave, provided FEFO picks remain sequenced ahead of dispatch staging.`;

  const fefoImpact = highFefo
    ? "Prioritising Changi first will materially increase FEFO breach risk for BIO-118, VAC-44, and INS-07 unless those amber SKUs receive a protected micro-wave before or alongside the urgent pick."
    : scores.fefo >= 55
      ? "FEFO impact is elevated but manageable if the urgent biologics order is released as a split wave and short-dated SKUs are reserved for the next pick sequence."
      : "FEFO impact is low; remaining SKUs retain enough pick capacity and expiry buffer after the urgent shipment.";

  const coldChainRisk = highCold
    ? "Cold-chain risk is high because congestion and temperature deviation risk compress the safe staging window. Keep product in validated 2-8C locations until the packing lane is ready."
    : scores.coldChain >= 55
      ? "Cold-chain risk is elevated. Use short staging windows, pre-cool packing materials, and avoid queueing biologics outside validated zones."
      : "Cold-chain exposure remains controlled with normal dock staging discipline.";

  const slaRisk = highSla
    ? "SLA risk is high. The Changi cut-off needs a reserved dispatch slot and priority lane clearance to avoid a downstream cargo delay."
    : scores.sla >= 55
      ? "SLA risk is elevated but recoverable if the dispatch dock is reserved before the packing wave completes."
      : "SLA timing is within buffer; FEFO protection can take priority without jeopardising Changi dispatch.";

  const recommendedActionByMode: Record<StrategyMode, string> = {
    fastest:
      "Prioritise the Changi biologics shipment immediately through the Priority Lane, assign the strongest available picker pair, and schedule a recovery FEFO wave for amber SKUs directly after dispatch confirmation.",
    fefo:
      "Hold the Changi hot-wave until a protected FEFO micro-wave clears BIO-118 and VAC-44, then release the biologics shipment through Packing Zone with a reserved dispatch slot.",
    balanced:
      "Run a controlled split wave: pick the urgent biologics shipment through Changi Priority Lane while ring-fencing one picker for amber FEFO SKUs and reserving Dispatch Dock capacity.",
  };

  const rejectedAlternativesByMode: Record<StrategyMode, string[]> = {
    fastest: [
      "Do not drain all pickers into the hot-wave because FEFO exposure would compound on short-dated SKUs.",
      "Do not stage biologics early at the dock because temperature deviation risk is not negligible.",
      "Do not defer the Changi shipment to the normal wave because SLA pressure is too high.",
    ],
    fefo: [
      "Do not fully prioritise Changi first because FEFO breach risk is the dominant operational exposure.",
      "Do not bypass QA Hold checks to save time because pharma release controls remain mandatory.",
      "Do not split every SKU into separate waves because picker workload would rise without improving cold-chain safety.",
    ],
    balanced: [
      "Do not run a pure fastest plan because it would overconsume picker capacity and raise FEFO risk.",
      "Do not run a pure FEFO-only plan because Changi SLA pressure still requires a protected dispatch lane.",
      "Do not queue products in Packing Zone before lane readiness because cold-chain risk rises with idle dwell time.",
    ],
  };

  return {
    prompt,
    operationalDiagnosis,
    fefoImpact,
    coldChainRisk,
    slaRisk,
    recommendedAction: recommendedActionByMode[mode],
    rejectedAlternatives: rejectedAlternativesByMode[mode],
    assumptions: [
      "All values are simulated for assignment demonstration and are not connected to live WMS, ERP, TMS, or sensor feeds.",
      "Biologics require validated 2-8C handling with no autonomous release outside approved SOPs.",
      "QA release is assumed available unless the QA Hold zone is explicitly escalated.",
      "Picker availability represents usable trained cold-chain labour for the current wave.",
    ],
    confidenceScore: scores.confidence,
    humanApprovalWarning:
      "Human approval required before execution. The AI recommendation is decision support only and must be reviewed by the Senior Warehouse Operations Planner or delegated supervisor.",
    humanApprovalRequired: true,
    provider: "deterministic",
  };
}

export function generateActionOutputs(
  controls: ScenarioControls,
  mode: StrategyMode,
): ActionOutputs {
  const scores = calculateRiskScores(controls, mode);
  const recommendation = generateAgentRecommendation(controls, mode);
  const now = new Date();

  return {
    warehouseInstruction:
      mode === "fefo"
        ? `Release FEFO micro-wave for BIO-118 and VAC-44 first, then route CHG-BIO-URGENT through Packing Zone and reserve Dispatch Dock. Keep all biologics in 2-8C storage until lane readiness is confirmed.`
        : mode === "fastest"
          ? `Create hot-wave CHG-BIO-URGENT, reserve Changi Priority Lane, assign two trained pickers, and trigger FEFO recovery wave for amber SKUs after dispatch scan. Monitor dock dwell time continuously.`
          : `Create split-wave plan: one picker pair handles CHG-BIO-URGENT via Changi Priority Lane while one protected picker clears amber FEFO SKUs. Reserve Dispatch Dock and keep QA Hold clear for exceptions.`,
    supervisorApprovalNote: `Approval requested for ${strategyLabels[mode]} with FEFO ${scores.fefo}, cold-chain ${scores.coldChain}, SLA ${scores.sla}, and overall risk ${scores.overall}. ${recommendation.humanApprovalWarning}`,
    customerUpdateMessage:
      scores.sla >= 70
        ? "Your Changi Cargo biologics shipment has been placed on a controlled priority warehouse plan. We are protecting validated cold-chain handling while working to secure the cargo cut-off."
        : "Your Changi Cargo biologics shipment is being prioritised under a controlled cold-chain plan. Current warehouse assessment indicates dispatch remains within service buffer.",
    sourceScenario: scenarioNameFor(controls, mode),
    sourceMode: mode,
    generatedAt: new Intl.DateTimeFormat("en-SG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(now),
    dataQualityLabel: "Simulated operational data",
    decisionSource: recommendation.provider === "openai"
      ? "AI-assisted recommendation"
      : "Deterministic fallback",
  };
}

export function approvalStatusFor(
  scores: RiskScores,
  humanRequired: boolean,
) {
  if (scores.overall >= 85) {
    return "Critical escalation required";
  }

  if (humanRequired || scores.overall >= 70) {
    return "Supervisor approval required due to biologics SOP";
  }

  if (scores.overall >= 55) {
    return "Supervisor awareness recommended";
  }

  return "Routine execution";
}

export function scenarioNameFor(
  controls: ScenarioControls,
  mode: StrategyMode,
) {
  const scores = calculateRiskScores(controls, mode);
  if (controls.urgencyLevel >= 85 && scores.fefo >= 65) {
    return "Changi biologics hot-wave with FEFO protection";
  }
  if (scores.coldChain >= 70) {
    return "Cold-chain constrained dispatch scenario";
  }
  if (mode === "fefo") {
    return "FEFO-first biologics planning scenario";
  }
  return "Balanced Changi fulfilment scenario";
}

export function createAuditEntry(
  controls: ScenarioControls,
  mode: StrategyMode,
  recommendedAction: string,
): AuditEntry {
  const scores = calculateRiskScores(controls, mode);
  const recommendation = generateAgentRecommendation(controls, mode);

  return {
    id: `${Date.now()}-${Math.round(Math.random() * 10000)}`,
    timestamp: new Intl.DateTimeFormat("en-SG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date()),
    scenarioName: scenarioNameFor(controls, mode),
    riskScores: scores,
    recommendationMode: mode,
    recommendedAction,
    humanApprovalRequired: recommendation.humanApprovalRequired,
    approvalStatus: approvalStatusFor(scores, recommendation.humanApprovalRequired),
    dataQualityLabel: "Simulated operational data",
    decisionSource:
      recommendation.provider === "openai"
        ? "AI-assisted recommendation"
        : "Deterministic fallback",
  };
}
