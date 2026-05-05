export type DataMode = "live" | "mock" | "offline" | "error" | "loading";

export type RuntimeSummary = {
  health?: Record<string, unknown>;
  runs?: { count: number; statuses: Record<string, number>; recent: unknown[] };
  hitl?: { count: number; items: unknown[] };
  artifacts?: { count: number; recent: unknown[] };
  modules?: string[];
  mode?: string;
};

export type ConsoleView = {
  name: string;
  route: string;
  title: string;
  description: string;
  data_key: string;
  refresh?: string;
};

export type Run = {
  run_id: string;
  id?: string;
  flow: string;
  version?: string;
  status: string;
  input?: Record<string, unknown>;
  steps?: Array<Record<string, unknown>>;
  artifacts?: string[];
  created_at?: number;
  updated_at?: number;
};

export type Artifact = {
  id: string;
  kind: string;
  title: string;
  content: unknown;
  run_id?: string | null;
  metadata?: Record<string, unknown>;
  created_at?: number;
};

export type TowerPlanResponse = {
  plan: Record<string, unknown>;
  artifact?: Artifact;
};
