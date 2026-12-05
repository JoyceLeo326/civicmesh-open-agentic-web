# CivicMesh Open-Agentic Campus & Climate Hub

> **Open Agentic Web Challenge** (Cognizant AI Lab × MIT Media Lab NANDA × Mozilla × AWS)  
> **Official Portal**: https://cognizant-agenticweb.devpost.com/  
> **Live Static Demo (GitHub Pages Project Path)**: https://joyceleo326.github.io/civicmesh-open-agentic-web/  
> Builder: **Jiarui Liu** (`jrleo326@gmail.com`) | Kunming University of Science and Technology

100% static, browser-native Open Agentic Web site (HTML + CSS + ES Module JS + JSON, **zero proprietary backend**, **zero external CDNs**).

> **Data Provenance & Discovery Scope Notice**:
> - Local campus mobility routes, microclimate advisories, accessibility schedules, and offline peer cards in `links.json` are **illustrative reference fixtures** for reproducible evaluation—NOT verified live municipal sensor or transit feeds.
> - Live HTTPS/CORS peer discovery (`LIVE_HTTP_200_DISCOVERED`) is cleanly separated from offline fallback fixtures (`ILLUSTRATIVE_CACHED_FIXTURE`) in both runtime outputs and the browser UI, and evaluators can probe any real public HTTPS `agent-network.json` URL directly in the **Peer Discovery** tab.
> - **Subpath vs. Apex Root Hosting**: GitHub Pages project hosting serves manifests under the project subpath (`https://joyceleo326.github.io/civicmesh-open-agentic-web/.well-known/agent-network.json`, HTTP 200). If an automated verifier strictly requires domain-root `/.well-known/agent-network.json`, deploy this identical `web_site/` folder to a dedicated apex/subdomain root (e.g., Cloudflare Pages, Vercel, or a custom domain).

## Standard Discovery Endpoints
- `./agent-network.json` — Declarative multi-agent graph (4 cooperative agents, WebMCP v0.2 tools, `sly_data` privacy boundary, explicit `data_provenance`)
- `./.well-known/agent-network.json` — Byte-identical RFC 8615 standard mirror for automated crawlers and remote agents (`.nojekyll` included)
- `./links.json` — Live public HTTPS/CORS verification target + clearly labeled illustrative offline peer fixtures

## Instant Local Preview & Verification
```bash
# 1. Run automated unit & specification tests
node --test ../tests/runtime.test.mjs

# 2. Serve statically with zero backend
python -m http.server 8080
# Open http://localhost:8080/
```

## Deploy to a Domain Root (Optional when Root `/.well-known/` Is Required)
Any static HTTPS host with CORS headers (Cloudflare Pages, Vercel, Netlify, or GitHub Pages with custom domain) serves `web_site/` at root `/` immediately with **$0 server inference cost** (BYOK + Zero-Key Local Deterministic Engine).
