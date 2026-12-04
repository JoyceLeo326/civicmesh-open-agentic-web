# CivicMesh Open-Agentic Campus & Climate Hub

> **Open Agentic Web Challenge** (Cognizant AI Lab × MIT Media Lab NANDA × Mozilla × AWS)  
> Builder: **Jiarui Liu** (`jrleo326@gmail.com`) | Kunming University of Science and Technology

100% static, browser-native Open Agentic Web site (HTML + CSS + ES Module JS + JSON, **zero proprietary backend**, **zero external CDNs**).

The peer cards and schedules included in this demo are illustrative fixtures, not verified live transit, environmental or accessibility information.

## Standard Discovery Endpoints
- `/agent-network.json` — Declarative multi-agent graph (4 cooperative agents, WebMCP v0.2 tools, `sly_data` privacy boundary)
- `/.well-known/agent-network.json` — RFC 8615 standard mirror for automated crawlers and remote agents
- `/links.json` — Federated cross-origin peer network links (Metro Transit, Microclimate Mesh, MIT NANDA Commons)

## Instant Local Preview & Verification
```bash
# 1. Run 16 automated unit & specification tests
node --test ../tests/runtime.test.mjs

# 2. Serve statically with zero backend
python -m http.server 8080
# Open http://localhost:8080/
```

## Deploy Globally in One Command (GitHub Pages / Cloudflare Pages / Vercel)
Any static HTTPS host with CORS headers serves `web_site/` immediately with **$0 server inference cost** (BYOK + Zero-Key Local Deterministic Engine).
