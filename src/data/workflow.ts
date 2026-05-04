import {
  UserPlus,
  Users,
  Sparkles,
  LayoutDashboard,
  CheckCheck,
  Send,
  TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type WorkflowStage = {
  id: string;
  number: number;
  title: string;
  description: string;
  icon: LucideIcon;
  substeps: string[];
};

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: "signup",
    number: 1,
    title: "Sign up",
    description: "Create your ViralityHub account in under a minute.",
    icon: UserPlus,
    substeps: ["Email + password", "Pick your niche", "Free credits added"],
  },
  {
    id: "setup",
    number: 2,
    title: "Setup creators",
    description: "Tell us who you study and what you make.",
    icon: Users,
    substeps: [
      "Add 5 competitor handles",
      "Pick speaking style",
      "Drop past scripts",
    ],
  },
  {
    id: "research",
    number: 3,
    title: "Daily research runs",
    description: "Every morning we scan, score and draft for you.",
    icon: Sparkles,
    substeps: [
      "Scrape competitor reels",
      "Detect viral outliers",
      "Generate hooks · script · caption · B-roll",
    ],
  },
  {
    id: "dashboard",
    number: 4,
    title: "Dashboard ready",
    description: "Today's brief lands on /today by 8am.",
    icon: LayoutDashboard,
    substeps: [
      "Topic of the day surfaced",
      "3 script versions generated",
      "Competitor signals attached",
    ],
  },
  {
    id: "pick",
    number: 5,
    title: "Pick a version",
    description: "Compare, tweak and lock the script you'll shoot.",
    icon: CheckCheck,
    substeps: ["Compare V1 / V2 / V3", "Edit hooks inline", "Approve final cut"],
  },
  {
    id: "publish",
    number: 6,
    title: "Shoot & publish",
    description: "Export the script + B-roll list and go.",
    icon: Send,
    substeps: ["One-tap export", "Captions copied", "Post to Reels / Shorts"],
  },
  {
    id: "track",
    number: 7,
    title: "Track performance",
    description: "Outliers feed back into tomorrow's research.",
    icon: TrendingUp,
    substeps: ["Views vs baseline", "Hook retention chart", "Auto-learn loop"],
  },
];
