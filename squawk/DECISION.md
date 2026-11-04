# Squawk: Design

Squawk is an error tracking platform. Developers add `squawk-sdk` to their app, errors are reported to Squawk, grouped into issues, and shown on a dashboard with search.

## 1. Functional requirements

1. A user can sign up, log in, and manage their own projects.
2. Creating a project gives an API key, shown once.
3. The SDK reports errors from browser and Node/Express apps using that key.
4. The system groups identical errors into issues with a count, first seen, and last seen.
5. The dashboard shows an issue list, issue details, an error timeline, and lets the user mark issues open, resolved, or ignored.
6. Users can search their errors by keyword and by meaning (semantic search).
7. An admin can see platform-level metadata, and access to error contents is audit-logged.
8. A read-only demo mode with seeded data.

## 2. Non-functional requirements

- **Performance:** the ingestion endpoint replies quickly, because slow work like embeddings happens after the response. Target: under 200 ms.
- **Reliability:** if Squawk is down or slow, the customer's app must not be affected. The SDK is fire-and-forget.
- **Scalability:** survive error bursts through SDK dedupe, per-key rate limits, grouping, and sampling.
- **Security and privacy:** hashed passwords and API keys, scrubbing of sensitive data, role-based access, audit logs.
- **Data retention:** old events delete automatically (TTL).
- **Consistency:** counts can be slightly delayed (eventual consistency is fine), but an issue must never be duplicated.
- **Usability:** the customer's setup is one line of code.
- **Cost:** runs on free tiers with no paid API keys.

## 3. Assumptions and estimation

- Demo scale: 100 projects, averaging 10 events per second.
- That is about 864,000 events a day.
- At roughly 2 KB per event, that is about 1.7 GB a day.
- Free database tiers are small, so sampling and TTL are required, not optional.

## 4. Out of scope

Source maps, performance monitoring, multi-region scale, LLM-generated answers, team collaboration features.

---

## 5. High-level design (HLD)


### Components

- **SDK:** catches errors in the customer's app and sends them.
- **Ingestion API:** validates, protects, groups, and stores errors. Public-facing, API-key auth.
- **Dashboard API:** serves the React app. JWT auth, user and admin routes.
- **MongoDB:** the single data store.
- **React app:** user dashboard and admin panel.
- **Embedding step:** computes a vector for each new issue after the response is sent.

### Main flows

1. **Report:** SDK, then ingestion API (key check, rate limit, scrub, fingerprint), then upsert the issue and store a sample event, then `202`.
2. **View:** React app, then dashboard API, then issues and pre-aggregated stats.
3. **Search:** query, then embed, then compare against the project's issues, then ranked results.

### Key HLD decisions

- One backend service (a monolith is simpler to build and explain).
- Issues and events are separate collections.
- Pre-aggregated counts for fast dashboards.
- Slow work happens after the response.

### Where it would scale later

- Put a queue between ingestion and the database.
- Split ingestion into its own service.
- Move similarity search to a vector index.
 