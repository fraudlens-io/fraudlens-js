export declare class FrodError extends Error {
  status?: number;
  code?: string;
  body?: unknown;
  constructor(message: string, meta?: { status?: number; code?: string; body?: unknown });
}

export type AssessInput = {
  email?: string;
  session_id?: string;
  ip?: string;
  user_id?: string;
  registered_at?: string | number;
  watch_mode?: "new_only" | "continuous";
  context?: Record<string, unknown>;
  policy?: "balanced" | "strict" | "soft" | string;
  force_deep?: boolean;
};

export type AssessResponse = {
  ok: boolean;
  request_id: string;
  score: number;
  action: "allow" | "challenge" | "block";
  raw_action?: "allow" | "challenge" | "block";
  reasons?: Array<{ code: string; message?: string }>;
  support?: Record<string, unknown>;
  billing?: Record<string, unknown>;
  dossier?: Record<string, unknown>;
  profile?: Record<string, unknown>;
  [key: string]: unknown;
};

export type FrictionHint = {
  action: string;
  friction: "none" | "step_up" | "deny" | "review";
  hint: string;
  enforce: false;
};

export declare class Frod {
  apiKey: string;
  baseUrl: string;
  constructor(opts: { apiKey?: string; secretKey?: string; baseUrl?: string });
  static watchModeForFlow(flow?: string): "new_only" | "continuous";
  /** Non-binding — your app still implements allow / MFA / deny. */
  static suggestFriction(action?: string): FrictionHint;
  assess(input: AssessInput, opts?: { idempotencyKey?: string }): Promise<AssessResponse>;
  email(address: string): Promise<Record<string, unknown>>;
  createNetworkSession(policy?: string): Promise<Record<string, unknown>>;
  networkSession(sessionId: string): Promise<Record<string, unknown>>;
  health(): Promise<Record<string, unknown>>;
}

/** @deprecated Use Frod — alias kept for older imports */
export declare class FraudLens extends Frod {}
