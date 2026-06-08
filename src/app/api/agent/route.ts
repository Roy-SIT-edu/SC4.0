import {
  DEFAULT_PROMPT,
  calculateRiskScores,
  generateAgentRecommendation,
  type AgentRecommendation,
  type RiskScores,
  type ScenarioControls,
  type StrategyMode,
} from "@/lib/orchestrator-model";

type AgentRequestBody = {
  question?: string;
  controls?: ScenarioControls;
  riskScores?: RiskScores;
  mode?: StrategyMode;
};

type OpenAIAgentSections = {
  diagnosis: string;
  fefoImpact: string;
  coldChainImpact: string;
  slaImpact: string;
  recommendedAction: string;
  rejectedAlternatives: string[];
  assumptions: string[];
  confidence: number;
  humanApprovalWarning: string;
};

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  const controls = normaliseControls(body?.controls);
  const mode = normaliseMode(body?.mode);
  const question = normaliseQuestion(body?.question);
  const riskScores = body?.riskScores ?? calculateRiskScores(controls, mode);

  const fallback = withFallbackReason(
    generateAgentRecommendation(controls, mode, question),
    "OpenAI API key is not configured.",
  );

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({
      recommendation: fallback,
      provider: "deterministic",
      fallbackReason: fallback.fallbackReason,
    });
  }

  try {
    const response = await fetch(OPENAI_RESPONSES_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL,
        input: [
          {
            role: "system",
            content:
              "You are a pharma cold-chain warehouse orchestration assistant. Return only the requested structured JSON. Be operational, specific, conservative, and always require human approval before execution.",
          },
          {
            role: "user",
            content: JSON.stringify(
              {
                assignmentContext:
                  "GSK Cold-Chain Warehouse Orchestrator demo for Changi Cargo biologics prioritisation. Use the current simulated scenario only.",
                userQuestion: question,
                recommendationMode: mode,
                scenarioValues: controls,
                riskScores,
                requiredSections: [
                  "diagnosis",
                  "FEFO impact",
                  "cold-chain impact",
                  "SLA impact",
                  "recommended action",
                  "rejected alternatives",
                  "assumptions",
                  "confidence",
                  "human approval warning",
                ],
              },
              null,
              2,
            ),
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "cold_chain_agent_recommendation",
            strict: true,
            schema: openAIAgentSchema,
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API returned ${response.status}`);
    }

    const payload = await response.json();
    const outputText = extractOutputText(payload);
    if (!outputText) {
      throw new Error("OpenAI response did not include output text.");
    }

    const sections = parseOpenAISections(outputText);
    if (!sections) {
      throw new Error("OpenAI response did not match the expected schema.");
    }

    const recommendation = mapSectionsToRecommendation(sections, question);

    return Response.json({
      recommendation,
      provider: "openai",
    });
  } catch (error) {
    const safeReason =
      error instanceof Error
        ? `OpenAI API unavailable: ${error.message}`
        : "OpenAI API unavailable.";

    const failedFallback = withFallbackReason(
      generateAgentRecommendation(controls, mode, question),
      safeReason,
    );

    return Response.json({
      recommendation: failedFallback,
      provider: "deterministic",
      fallbackReason: failedFallback.fallbackReason,
    });
  }
}

const openAIAgentSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "diagnosis",
    "fefoImpact",
    "coldChainImpact",
    "slaImpact",
    "recommendedAction",
    "rejectedAlternatives",
    "assumptions",
    "confidence",
    "humanApprovalWarning",
  ],
  properties: {
    diagnosis: {
      type: "string",
      description: "Operational diagnosis of the current scenario.",
    },
    fefoImpact: {
      type: "string",
      description: "Impact on FEFO fulfilment for remaining SKUs.",
    },
    coldChainImpact: {
      type: "string",
      description: "Cold-chain handling and temperature integrity impact.",
    },
    slaImpact: {
      type: "string",
      description: "SLA and Changi Cargo deadline impact.",
    },
    recommendedAction: {
      type: "string",
      description: "Recommended operational action for the planner.",
    },
    rejectedAlternatives: {
      type: "array",
      minItems: 2,
      maxItems: 5,
      items: { type: "string" },
      description: "Operational alternatives rejected and why.",
    },
    assumptions: {
      type: "array",
      minItems: 2,
      maxItems: 6,
      items: { type: "string" },
      description: "Assumptions used for this recommendation.",
    },
    confidence: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      description: "Confidence score from 0 to 100.",
    },
    humanApprovalWarning: {
      type: "string",
      description: "Clear warning that human approval is required.",
    },
  },
};

async function readJsonBody(request: Request): Promise<AgentRequestBody | null> {
  try {
    return (await request.json()) as AgentRequestBody;
  } catch {
    return null;
  }
}

function normaliseQuestion(question: unknown) {
  return typeof question === "string" && question.trim()
    ? question.trim()
    : DEFAULT_PROMPT;
}

function normaliseMode(mode: unknown): StrategyMode {
  return mode === "fastest" || mode === "fefo" || mode === "balanced"
    ? mode
    : "balanced";
}

function normaliseControls(controls: unknown): ScenarioControls {
  const value = controls as Partial<ScenarioControls> | null | undefined;

  return {
    urgencyLevel: normaliseScore(value?.urgencyLevel, 62),
    pickerAvailability: normaliseScore(value?.pickerAvailability, 72),
    coldRoomCongestion: normaliseScore(value?.coldRoomCongestion, 44),
    orderVolume: normaliseScore(value?.orderVolume, 58),
    slaDeadlinePressure: normaliseScore(value?.slaDeadlinePressure, 66),
    temperatureDeviationRisk: normaliseScore(value?.temperatureDeviationRisk, 28),
  };
}

function normaliseScore(value: unknown, fallback: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.round(Math.min(100, Math.max(0, value)));
}

function extractOutputText(payload: unknown) {
  const response = payload as {
    output_text?: unknown;
    output?: Array<{
      content?: Array<{
        type?: string;
        text?: unknown;
      }>;
    }>;
  };

  if (typeof response.output_text === "string") {
    return response.output_text;
  }

  for (const output of response.output ?? []) {
    for (const content of output.content ?? []) {
      if (
        (content.type === "output_text" || content.type === "text") &&
        typeof content.text === "string"
      ) {
        return content.text;
      }
    }
  }

  return null;
}

function parseOpenAISections(outputText: string): OpenAIAgentSections | null {
  try {
    const parsed = JSON.parse(outputText) as Partial<OpenAIAgentSections>;
    if (
      typeof parsed.diagnosis !== "string" ||
      typeof parsed.fefoImpact !== "string" ||
      typeof parsed.coldChainImpact !== "string" ||
      typeof parsed.slaImpact !== "string" ||
      typeof parsed.recommendedAction !== "string" ||
      !isStringArray(parsed.rejectedAlternatives) ||
      !isStringArray(parsed.assumptions) ||
      typeof parsed.confidence !== "number" ||
      typeof parsed.humanApprovalWarning !== "string"
    ) {
      return null;
    }

    return {
      diagnosis: parsed.diagnosis,
      fefoImpact: parsed.fefoImpact,
      coldChainImpact: parsed.coldChainImpact,
      slaImpact: parsed.slaImpact,
      recommendedAction: parsed.recommendedAction,
      rejectedAlternatives: parsed.rejectedAlternatives,
      assumptions: parsed.assumptions,
      confidence: normaliseScore(parsed.confidence, 70),
      humanApprovalWarning: parsed.humanApprovalWarning,
    };
  } catch {
    return null;
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function mapSectionsToRecommendation(
  sections: OpenAIAgentSections,
  question: string,
): AgentRecommendation {
  return {
    prompt: question,
    operationalDiagnosis: sections.diagnosis,
    fefoImpact: sections.fefoImpact,
    coldChainRisk: sections.coldChainImpact,
    slaRisk: sections.slaImpact,
    recommendedAction: sections.recommendedAction,
    rejectedAlternatives: sections.rejectedAlternatives,
    assumptions: sections.assumptions,
    confidenceScore: sections.confidence,
    humanApprovalWarning: sections.humanApprovalWarning,
    humanApprovalRequired: true,
    provider: "openai",
  };
}

function withFallbackReason(
  recommendation: AgentRecommendation,
  fallbackReason: string,
): AgentRecommendation {
  return {
    ...recommendation,
    provider: "deterministic",
    fallbackReason,
  };
}
