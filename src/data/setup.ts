// Setup form types, defaults, and pure helpers (computeScore, computeCost).
// All math lives here so it's easy to test/swap later.

export type Cadence = "daily" | "weekly" | "monthly";
export type SpeakingStyleKey =
  | "casual-hinglish"
  | "calm-expert"
  | "punchy-meme"
  | "story-driven";
export type Platform = "instagram-reels" | "youtube-shorts" | "tiktok";
export type ContentGoalKey =
  | "grow-audience"
  | "sell-product"
  | "get-clients"
  | "build-personal-brand"
  | "drive-newsletter"
  | "other";
export type DigestInclude = "full" | "hooks-caption" | "summary";

export type SetupForm = {
  // ① Creator Profile
  niche: string;
  audience: string;
  speakingStyleKey: SpeakingStyleKey | "";
  speakingStyle: string;
  contentGoal: ContentGoalKey | "";
  contentGoalOther: string;
  pastScripts: string[];
  avoidList: string;
  signatureStyle: string;
  platform: Platform[];

  // ② Competitor Sources
  igCreators: string[];
  reelsPerCreator: 5 | 10 | 15;
  keywords: string[];
  twitterKeywordsEnabled: boolean;
  twitterKeywords: string[];
  subreddits: string[];

  // ③ Run Preferences
  cadence: Cadence;
  autoRunEnabled: boolean;
  autoRunDay: string; // Monday..Sunday for weekly
  autoRunDate: number; // 1..28 for monthly
  autoRunTime: string; // "09:00"

  // ④ Email Digest
  emailDigestEnabled: boolean;
  digestEmail: string;
  digestInclude: DigestInclude;
  digestTime: string;
};

export const DEFAULT_FORM: SetupForm = {
  niche: "",
  audience: "",
  speakingStyleKey: "",
  speakingStyle: "",
  contentGoal: "",
  contentGoalOther: "",
  pastScripts: [],
  avoidList: "",
  signatureStyle: "",
  platform: ["instagram-reels"],

  igCreators: [""],
  reelsPerCreator: 10,
  keywords: [],
  twitterKeywordsEnabled: false,
  twitterKeywords: [],
  subreddits: [],

  cadence: "weekly",
  autoRunEnabled: false,
  autoRunDay: "Monday",
  autoRunDate: 1,
  autoRunTime: "09:00",

  emailDigestEnabled: false,
  digestEmail: "",
  digestInclude: "full",
  digestTime: "09:30",
};

export const SPEAKING_STYLE_PRESETS: {
  key: SpeakingStyleKey;
  emoji: string;
  title: string;
  description: string;
  text: string;
}[] = [
  {
    key: "casual-hinglish",
    emoji: "🔥",
    title: "Casual Hinglish",
    description: "Energetic, direct, no fluff. Hindi + English mix.",
    text:
      "Casual Hinglish, energetic, direct, no fluff. Mix of Hindi and English. Use words like yaar, bhai, seriously. Short sentences. Speak like talking to a friend over chai.",
  },
  {
    key: "calm-expert",
    emoji: "🎓",
    title: "Calm Expert",
    description: "Authoritative educator tone, full English.",
    text:
      "Calm, authoritative, educator tone in full English. Pause-driven delivery. Use frameworks and structured points. Sound like a teacher who's done this for years.",
  },
  {
    key: "punchy-meme",
    emoji: "😂",
    title: "Punchy Meme",
    description: "Gen Z, fast cuts, pop-culture aware.",
    text:
      "Gen Z energy, fast cuts, pop-culture references, self-deprecating humor. Aware of trending audio and meme formats. Very online.",
  },
  {
    key: "story-driven",
    emoji: "📖",
    title: "Story-driven",
    description: "Personal, intimate, vulnerable narrator.",
    text:
      "Personal, intimate, vulnerable. Narrate a journey or moment. Slower pace, build emotion. Use 'I' a lot. Make the viewer feel something.",
  },
];

export const NICHE_EXAMPLES = [
  "AI tools for creators",
  "Fitness for busy moms",
  "Personal finance for Gen Z",
  "Agency growth for B2B",
];

export const AUDIENCE_EXAMPLES = [
  "Entrepreneurs 25–40 who want to save time",
  "Working moms who want to stay fit in 20 min/day",
  "College students learning to invest with ₹5k",
  "SaaS founders struggling to land enterprise clients",
];

export const AVOID_EXAMPLES = [
  "Too salesy",
  "Fake hype",
  "Corporate / robotic",
  "Self-help guru",
  "Generic motivational",
];

export const SIGNATURE_EXAMPLES = [
  "Always start with a question",
  "Always show the result first, then explain how",
  "Open with a contrarian take",
  "Open with a surprising stat or number",
];

export const KEYWORD_EXAMPLES = [
  "claude code",
  "n8n automation",
  "AI tools",
  "personal finance india",
  "fitness tips",
  "#buildinpublic",
  "SaaS growth",
];

export const SUBREDDIT_PLACEHOLDERS = [
  { name: "ClaudeAI", subs: "807K", matches: 23 },
  { name: "ChatGPT", subs: "2.1M", matches: 18 },
  { name: "n8n", subs: "45K", matches: 12 },
  { name: "automation", subs: "78K", matches: 8 },
  { name: "SaaS", subs: "420K", matches: 7 },
];

export const STARTER_PACK: Partial<SetupForm> = {
  niche: "AI tools for creators",
  audience: "Entrepreneurs 25–40 who want to save time",
  speakingStyleKey: "casual-hinglish",
  speakingStyle: SPEAKING_STYLE_PRESETS[0].text,
  contentGoal: "build-personal-brand",
  keywords: ["claude code", "n8n automation", "AI tools"],
};

// ────────────────────────────────────────────────────────────
// Profile Strength scoring (max 110, normalized to %)
// ────────────────────────────────────────────────────────────
export function computeScore(f: SetupForm) {
  const igCount = f.igCreators.filter((u) => u.trim()).length;
  const kwCount = f.keywords.filter((k) => k.trim()).length;
  const igPts = igCount >= 3 ? 15 : igCount === 2 ? 10 : igCount === 1 ? 5 : 0;
  const kwPts = kwCount >= 3 ? 15 : kwCount === 2 ? 10 : kwCount === 1 ? 5 : 0;

  const score =
    (f.niche.trim() ? 10 : 0) +
    (f.audience.trim() ? 10 : 0) +
    (f.speakingStyle.trim() ? 10 : 0) +
    (f.contentGoal ? 5 : 0) +
    (f.pastScripts.some((s) => s.trim()) ? 20 : 0) +
    (f.avoidList.trim() ? 5 : 0) +
    (f.signatureStyle.trim() ? 5 : 0) +
    (f.platform.length > 0 ? 5 : 0) +
    igPts +
    kwPts +
    (f.subreddits.length > 0 ? 5 : 0) +
    (f.emailDigestEnabled ? 5 : 0);

  const percent = Math.round((score / 110) * 100);
  return { score, percent };
}

export type StrengthTier = {
  label: string;
  message: string;
  barClass: string; // applied to Progress indicator
  textClass: string;
};

export function getTier(percent: number): StrengthTier {
  if (percent < 30)
    return {
      label: "Basic profile",
      message: "You'll get generic output. Fill more to improve.",
      barClass: "[&>div]:bg-destructive",
      textClass: "text-destructive",
    };
  if (percent < 60)
    return {
      label: "Good start",
      message: "Working profile — add past scripts for better tone.",
      barClass: "[&>div]:bg-brand-orange",
      textClass: "text-brand-orange",
    };
  if (percent < 85)
    return {
      label: "Strong profile",
      message: "Solid setup — quality scripts incoming.",
      barClass: "[&>div]:bg-brand-purple",
      textClass: "text-brand-purple",
    };
  return {
    label: "Pro profile",
    message: "Maxed out — every signal is locked in.",
    barClass: "[&>div]:bg-[image:var(--gradient-brand)]",
    textClass: "text-brand-pink",
  };
}

// ────────────────────────────────────────────────────────────
// Cost Estimator (credits only). Math shown inline to user.
// ────────────────────────────────────────────────────────────
export const COST_RATES = {
  perReelInstagram: 0.07,
  perReelWhisper: 0.05,
  perRedditResult: 0.05,
  redditResultsPerKeyword: 10,
  perTweet: 0.01,
  tweetsPerKeyword: 50,
  maxTweets: 150,
  scriptRun: 0.2,
};

export type CostBreakdown = {
  numCreators: number;
  reelsPerCreator: number;
  totalReels: number;
  numKeywords: number;
  ig: number;
  whisper: number;
  reddit: number;
  twitter: number;
  script: number;
  totalPerRun: number;
  runsPerMonth: number;
  totalPerMonth: number;
  cadence: Cadence;
};

export function computeCost(f: SetupForm): CostBreakdown {
  const numCreators = Math.max(0, f.igCreators.filter((u) => u.trim()).length);
  const numKeywords = Math.max(0, f.keywords.filter((k) => k.trim()).length);
  const totalReels = numCreators * f.reelsPerCreator;

  const ig = totalReels * COST_RATES.perReelInstagram;
  const whisper = totalReels * COST_RATES.perReelWhisper;
  const reddit =
    numKeywords * COST_RATES.redditResultsPerKeyword * COST_RATES.perRedditResult;
  const tweets = Math.min(
    COST_RATES.maxTweets,
    numKeywords * COST_RATES.tweetsPerKeyword,
  );
  const twitter = tweets * COST_RATES.perTweet;
  const script = COST_RATES.scriptRun;

  const totalPerRun = ig + whisper + reddit + twitter + script;
  const runsPerMonth = { daily: 30, weekly: 4, monthly: 1 }[f.cadence];

  return {
    numCreators,
    reelsPerCreator: f.reelsPerCreator,
    totalReels,
    numKeywords,
    ig,
    whisper,
    reddit,
    twitter,
    script,
    totalPerRun,
    runsPerMonth,
    totalPerMonth: totalPerRun * runsPerMonth,
    cadence: f.cadence,
  };
}

export function fmtCr(n: number) {
  return `${n.toFixed(2)} cr`;
}

// ────────────────────────────────────────────────────────────
// Field-level format validation (handles, names)
// ────────────────────────────────────────────────────────────

const IG_USERNAME = /^[A-Za-z0-9._]{1,30}$/;
const IG_URL = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?$/i;
const SUBREDDIT_NAME = /^[A-Za-z0-9_]{2,21}$/;
const TWITTER_HANDLE = /^@[A-Za-z0-9_]{1,15}$/;

export function validateIgCreator(input: string): string | null {
  if (!input.trim()) return null;
  const trimmed = input.trim();
  if (IG_URL.test(trimmed)) return null;
  if (IG_USERNAME.test(trimmed.replace(/^@/, ""))) return null;
  return "Use @handle or an instagram.com/handle URL";
}

export function validateSubreddit(input: string): string | null {
  if (!input.trim()) return null;
  const name = input.trim().replace(/^\/?r\//i, "");
  if (SUBREDDIT_NAME.test(name)) return null;
  return "Letters, numbers, or underscore (2–21 chars)";
}

export function validateTwitterKeyword(input: string): string | null {
  if (!input.trim()) return null;
  const trimmed = input.trim();
  // Only validate as a handle if it looks like one (starts with @).
  // Plain keywords pass through.
  if (trimmed.startsWith("@") && !TWITTER_HANDLE.test(trimmed)) {
    return "Twitter handle: @ then letters/numbers/underscore (max 15 chars)";
  }
  return null;
}

export type ValidationError = {
  field: "igCreators" | "subreddits" | "twitterKeywords";
  index: number;
  value: string;
  message: string;
};

export function getValidationErrors(f: SetupForm): ValidationError[] {
  const out: ValidationError[] = [];
  f.igCreators.forEach((v, idx) => {
    const msg = validateIgCreator(v);
    if (msg) out.push({ field: "igCreators", index: idx, value: v, message: msg });
  });
  f.subreddits.forEach((v, idx) => {
    const msg = validateSubreddit(v);
    if (msg) out.push({ field: "subreddits", index: idx, value: v, message: msg });
  });
  f.twitterKeywords.forEach((v, idx) => {
    const msg = validateTwitterKeyword(v);
    if (msg)
      out.push({ field: "twitterKeywords", index: idx, value: v, message: msg });
  });
  return out;
}

// ────────────────────────────────────────────────────────────
// Validation — which REQUIRED fields are missing
// ────────────────────────────────────────────────────────────
export function getMissingRequired(f: SetupForm): string[] {
  const missing: string[] = [];
  if (!f.niche.trim()) missing.push("Niche / Topic");
  if (!f.audience.trim()) missing.push("Target Audience");
  if (!f.speakingStyle.trim()) missing.push("Speaking Style");
  if (!f.contentGoal) missing.push("Content Goal");
  if (f.platform.length === 0) missing.push("Platform Focus");
  if (f.igCreators.filter((u) => u.trim()).length === 0)
    missing.push("Instagram Creators");
  if (f.keywords.filter((k) => k.trim()).length === 0)
    missing.push("Topics / Keywords");
  return missing;
}

export const STORAGE_KEY = "viralityhub:setup:v1";
