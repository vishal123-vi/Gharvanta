# Gharvanta Changes Overview

This file summarizes the changes made after reviewing the project and the supplied [System Design Journey](https://github.com/xDAnkit/system-design-journey) reference. The reference's code was not copied; only applicable operational ideas were adapted.

## What changed and what it does

| Area | Change | Practical effect |
|---|---|---|
| Production configuration | [server/src/config/env.js](server/src/config/env.js) validates production settings; [server/src/config/db.js](server/src/config/db.js) refuses an in-memory database in production. | Missing MongoDB configuration or a weak/example JWT secret stops startup instead of silently running insecurely. |
| Sample data | [server/src/utils/seedData.js](server/src/utils/seedData.js) blocks sample seeding in production. | Demo users and sample data cannot be seeded accidentally into a production database. |
| Signup roles | [server/src/controllers/authController.js](server/src/controllers/authController.js) assigns new public signups the customer role; [client/src/components/auth/RegisterForm.jsx](client/src/components/auth/RegisterForm.jsx) explains partner verification is not available yet. | A new user cannot grant themselves seller, restaurant, or delivery access. Existing privileged accounts are not automatically changed and must be reviewed separately. |
| Rate limiting | Added [express-rate-limit](server/package.json), [server/src/middlewares/rateLimitMiddleware.js](server/src/middlewares/rateLimitMiddleware.js), and applied limits in [authRoutes.js](server/src/routes/authRoutes.js) and [orderRoutes.js](server/src/routes/orderRoutes.js). | Auth endpoints allow 10 attempts per IP per 15 minutes; order tracking allows 30 per IP per 15 minutes. This default store is local to each server process. |
| Order IDs | [server/src/controllers/orderController.js](server/src/controllers/orderController.js) now generates the random part with Node's cryptographic random generator. | Order numbers are harder to guess than the previous short `Math.random()` suffix. |
| Health checks | [server/src/app.js](server/src/app.js) keeps `/api/health` as a liveness check and adds `/api/ready` for MongoDB readiness. | Hosting can distinguish “process is alive” from “API can serve database-backed requests”; readiness returns HTTP 503 while MongoDB is disconnected. |
| Tests | Added the `npm test` script and [server/test/api-hardening.test.js](server/test/api-hardening.test.js). | Focused checks cover readiness, auth rate limiting, and rejection of the example production JWT secret. |
| Setup documentation | Updated [README.md](README.md) and [server/.env.example](server/.env.example). | Documents production environment requirements, proxy configuration, and deployment limitations. |

## `server/package.json` additions

- `express-rate-limit` (`^7.5.0`): adds request throttling for authentication and order tracking endpoints.
- `test`: runs the backend's built-in Node.js test suite with `node --test`.

The dependency lockfile was updated as well. After pulling these changes, run `npm install` in `server` if dependencies are not already installed.

## Deployment notes and remaining work

- For production, set `NODE_ENV=production`, `MONGO_URI`, and a unique `JWT_SECRET` with at least 32 characters. Set `TRUST_PROXY_HOPS` to the exact proxy-hop count only when deployed behind a trusted reverse proxy.
- Rate limiting currently uses per-process memory. Before running multiple API instances, configure a shared store (for example Redis); otherwise each instance has a separate limit counter.
- Verify existing admin, seller, restaurant, and delivery accounts before deployment. This change only restricts newly created public accounts.
- Password reset and real two-factor authentication are still not implemented.
- `npm audit --omit=dev` reported two critical MongoDB/Mongoose dependency advisories. The suggested fix requires a Mongoose major-version upgrade; evaluate and test that separately before production.

## Validation performed

- `npm test` in `server`: 3 tests passed.
- `npm run build` in `client`: passed.
- Backend JavaScript syntax checks: passed.
- Production configuration check with missing `MONGO_URI`: failed startup as intended.
