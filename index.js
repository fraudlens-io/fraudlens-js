/**
 * @fraudlens/sdk — server SDK for FraudLens Antifraud API.
 * Use a secret key (fk_sk_*). Never ship this package's apiKey to the browser.
 * Browser collection: /assets/frod.js or @fraudlens/browser with fk_pk_*.
 */

export class FrodError extends Error {
  /**
   * @param {string} message
   * @param {{ status?: number, code?: string, body?: any }} meta
   */
  constructor(message, meta = {}) {
    super(message);
    this.name = "FrodError";
    this.status = meta.status;
    this.code = meta.code;
    this.body = meta.body;
  }
}

export class Frod {
  /**
   * @param {{ apiKey: string, secretKey?: string, baseUrl?: string }} opts
   */
  constructor(opts) {
    const key = opts?.secretKey || opts?.apiKey;
    if (!key) throw new Error("secretKey (fk_sk_*) required");
    if (String(key).startsWith("fk_pk_")) {
      throw new Error("Publishable keys cannot call the server SDK — hang frod.js with fk_pk_* in the browser");
    }
    this.apiKey = key;
    this.baseUrl = (opts.baseUrl || "https://fraudlens.io").replace(/\/$/, "");
  }

  /** Alias — same class */
  static get FraudLens() {
    return Frod;
  }

  async _req(method, path, body, headers = {}) {
    const res = await fetch(this.baseUrl + path, {
      method,
      headers: {
        "X-Api-Key": this.apiKey,
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const code = data?.error?.code || "http_error";
      const message = data?.error?.message || res.statusText || code;
      throw new FrodError(message, { status: res.status, code, body: data });
    }
    return data;
  }

  /**
   * Pick watch_mode from a flow name (convention, not enforced).
   * signup/trial → new_only; login/checkout/payout/reset → continuous.
   * @param {string} [flow]
   * @returns {"new_only"|"continuous"}
   */
  static watchModeForFlow(flow) {
    const f = String(flow || "").toLowerCase().replace(/-/g, "_");
    if (
      f === "signup" ||
      f === "register" ||
      f === "registration" ||
      f === "trial" ||
      f === "trial_start" ||
      f === "oauth_signup"
    ) {
      return "new_only";
    }
    return "continuous";
  }

  /**
   * Non-binding UX hint from assess.action — your app still enforces.
   * @param {string} action
   */
  static suggestFriction(action) {
    const a = String(action || "").toLowerCase();
    if (a === "allow") {
      return { action: "allow", friction: "none", hint: "Proceed — no extra step required.", enforce: false };
    }
    if (a === "challenge") {
      return {
        action: "challenge",
        friction: "step_up",
        hint: "Recommended: MFA, 3DS, email/SMS code, or review queue.",
        enforce: false,
      };
    }
    if (a === "block") {
      return {
        action: "block",
        friction: "deny",
        hint: "Recommended: deny or hold for manual review. Store assess.support for CS.",
        enforce: false,
      };
    }
    return { action: a || "unknown", friction: "review", hint: "Unknown action — treat as human review.", enforce: false };
  }

  /**
   * Unified risk assess. Prefer passing your shop user_id (dossier / light reuse).
   * @param {{ email?: string, session_id?: string, ip?: string, user_id?: string, watch_mode?: string, context?: object, policy?: string }} input
   * @param {{ idempotencyKey?: string }} [opts]
   */
  assess(input, { idempotencyKey } = {}) {
    const body = { ...(input || {}) };
    if (!body.watch_mode && body.context && body.context.flow) {
      body.watch_mode = Frod.watchModeForFlow(body.context.flow);
    }
    return this._req(
      "POST",
      "/v1/assess",
      body,
      idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
    );
  }

  /** Email reputation (EmailRep-compatible + score). */
  email(address) {
    return this._req("GET", `/v1/email/${encodeURIComponent(address)}`);
  }

  /** Create live network session (0 credits) — prefer browser pk_ for real clients. */
  createNetworkSession(policy = "balanced") {
    return this._req("POST", "/v1/network/sessions", { policy });
  }

  /** Read network session result (secret key). */
  networkSession(sessionId) {
    return this._req("GET", `/v1/network/sessions/${encodeURIComponent(sessionId)}`);
  }

  health() {
    return this._req("GET", "/v1/health");
  }
}

export { Frod as FraudLens };
export default Frod;
