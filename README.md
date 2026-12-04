# fraudlens-js

Thin **Node.js server** client for the [FraudLens](https://fraudlens.io) antifraud API.

- `POST /v1/assess` — email + optional live session → `allow | challenge | block`
- `GET /v1/email/{address}` — EmailRep-shaped mailbox reputation
- Helpers: `watchModeForFlow`, `suggestFriction` (non-binding)

```bash
npm i fraudlens-js
```

```js
import { Frod } from "fraudlens-js";

const fl = new Frod({ secretKey: process.env.FRAUDLENS_SECRET_KEY });

const res = await fl.assess(
  {
    email: "user@example.com",
    session_id: "ses_…",        // from hung https://fraudlens.io/c.js
    user_id: "merchant-user-1", // YOUR end-user id — never invent per request
    context: { flow: "signup" },
  },
  { idempotencyKey: crypto.randomUUID() },
);

if (res.action === "block") { /* deny */ }
else if (res.action === "challenge") { /* MFA */ }
else { /* allow */ }
```

**Browser:** hang collect with `fk_pk_*` — see [fraudlens-examples/hang](https://github.com/fraudlens-io/fraudlens-examples/tree/main/hang) and [placement docs](https://fraudlens.io/docs/placement/).

**Not included:** scoring core, DNS harvest DB, weight matrices (Cloud only).

OpenAPI · Postman · curl: [fraudlens-examples](https://github.com/fraudlens-io/fraudlens-examples)

Keywords: antifraud, email reputation, signup fraud, EmailRep alternative, residential proxy detection.

MIT · https://fraudlens.io
