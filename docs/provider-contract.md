# Provider Contract

Codex Pulse providers are read-only adapters. A `UsageProvider` may read quota
information and return a normalized `CodexUsageSnapshot`; it must not log in,
change Codex behavior, mutate account state, or pass raw provider responses to
the renderer.

## Allowed Data Sources

Future providers may use only documented, user-authorized, read-only sources:

- Official public APIs.
- Official CLI output that is explicitly documented as read-only.
- Local read-only files the user explicitly selects or configures.
- Official client caches that are clearly documented as local quota state.

## Forbidden Data Sources

The following are 禁止:

- Web crawlers or page scraping.
- Cookie 抓取.
- Session reading.
- Browser automation.
- Simulated login flows.
- Browser password storage.
- Unauthorized private APIs.
- High-frequency polling.
- Multi-account polling.
- Authentication bypasses.

## Credential Rules

Providers must not write credentials to project files, settings storage,
renderer state, logs, or test fixtures. Errors must be redacted before they are
stored or shown. The renderer must never receive tokens, cookies, sessions,
passwords, API keys, refresh tokens, access tokens, or raw account responses.

## Output Model

Every provider must return a `CodexUsageSnapshot`. Renderer code depends only on
that model and must not branch on provider-specific raw response formats.

## Mock Provider Rules

Mock data must always be labeled as `Mock Preview` or `Demo Data`. It must never
pretend to be real Codex account quota.
