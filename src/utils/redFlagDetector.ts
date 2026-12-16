/**
 * Red Flag Medical Emergency Detector
 * Evaluates symptoms for acute life-threatening emergencies requiring immediate 112/108 call.
 * Handles English, Hindi, and Hinglish phrases.
 */

export interface RedFlagResult {
  isRedFlag: boolean;
  category?: 'cardiac' | 'respiratory' | 'stroke' | 'hemorrhage' | 'allergic' | 'trauma' | 'mental_health';
  reason?: string;
  emergencyAction: string;
}

const RED_FLAG_PATTERNS: Array<{
  category: RedFlagResult['category'];
  reason: string;
  regex: RegExp;
}> = [
  {
    category: 'cardiac',
    reason: 'Possible cardiac event or severe acute chest pain',
    regex: /\b(chest\s*pain|crushing\s*chest|heart\s*attack|chhati\s*me\s*dard|dil\s*me\s*dard|seene\s*me\s*dard|chest\s*tightness\s*(and|with)\s*(arm|jaw|sweat)|left\s*arm\s*pain\s*(and|with)\s*chest)\b/i,
  },
  {
    category: 'respiratory',
    reason: 'Severe respiratory distress or inability to breathe',
    regex: /\b(cannot\s*breathe|severe\s*shortness\s*of\s*breath|saans\s*(nahi|nhi)\s*aa\s*rahi|saans\s*lene\s*me\s*(bahut|zyada)\s*takleef|gasping\s*for\s*(air|breath)|choking|blue\s*lips\s*breath)\b/i,
  },
  {
    category: 'stroke',
    reason: 'Possible acute stroke warning signs (FAST)',
    regex: /\b(stroke|face\s*droop(ing)?|slurred\s*speech|one\s*side\s*paralysis|sudden\s*numbness\s*one\s*side|ek\s*taraf\s*(sunn|paralyse)|bolne\s*me\s*dikkat\s*stroke)\b/i,
  },
  {
    category: 'hemorrhage',
    reason: 'Uncontrolled heavy bleeding or internal hemorrhage signs',
    regex: /\b(heavy\s*bleeding|coughing\s*(up)?\s*blood|vomiting\s*blood|khoon\s*ki\s*ulti|bahut\s*khoon\s*beh\s*raha|uncontrolled\s*bleeding)\b/i,
  },
  {
    category: 'allergic',
    reason: 'Severe anaphylactic allergic reaction',
    regex: /\b(anaphylaxis|throat\s*closing|gala\s*band\s*ho\s*raha|swollen\s*throat\s*cannot\s*swallow|severe\s*allergic\s*reaction)\b/i,
  },
  {
    category: 'mental_health',
    reason: 'Acute crisis or risk of self-harm',
    regex: /\b(suicid(e|al)|kill\s*myself|harm\s*myself|khudkushi|apne\s*aap\s*ko\s*khatam|end\s*my\s*life)\b/i,
  },
  {
    category: 'trauma',
    reason: 'Loss of consciousness or severe trauma',
    regex: /\b(unconscious|passed\s*out\s*(cannot|not)\s*wake|behoshi\s*hai|sudden\s*seizure\s*first\s*time)\b/i,
  },
];

export function detectRedFlag(text: string): RedFlagResult {
  if (!text || typeof text !== 'string') {
    return {
      isRedFlag: false,
      emergencyAction: '',
    };
  }

  const normalized = text.toLowerCase().trim();

  for (const item of RED_FLAG_PATTERNS) {
    if (item.regex.test(normalized)) {
      return {
        isRedFlag: true,
        category: item.category,
        reason: item.reason,
        emergencyAction: 'Call 112 (National Emergency) or 108 (Ambulance) immediately. Do not wait for online advice.',
      };
    }
  }

  return {
    isRedFlag: false,
    emergencyAction: '',
  };
}
