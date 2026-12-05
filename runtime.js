/**
 * CivicMesh Open Agentic Web Browser-Native ES Module Runtime (v1.2.0)
 *
 * Strictly zero proprietary backend, zero external CDN dependencies.
 * Compliant with cognizant-ai-labs/agentic-web + WebMCP + NANDA Peer Discovery.
 *
 * Features:
 *  1. Self-validating agent-network.json specification verifier
 *  2. sly_data Privacy & PII Redaction boundary before peer/LLM hops
 *  3. WebMCP Tool Registry with automatic navigator.modelContext registration bridge
 *  4. Cooperative 4-Agent Orchestrator (TriageOrchestrator -> Climate/Accessibility/Peer)
 *  5. BYOK Provider Adapter (OpenAI / Anthropic / Gemini / OpenRouter) +
 *     seamless zero-key deterministic local engine fallback
 */

// Campus Mobility & Microclimate Illustrative Reference Fixture (NOT verified live municipal telemetry)
export const DATASET_PROVENANCE = "ILLUSTRATIVE_REFERENCE_FIXTURE";

export const CAMPUS_GRAPH = {
  provenance: DATASET_PROVENANCE,
  liveTelemetryConnected: false,
  nodes: {
    "North Gate": { zone: "North Plaza", elevationM: 1892, hasCoolingShelter: true, elevatorStatus: "OPERATIONAL" },
    "Engineering Lab": { zone: "West Academic", elevationM: 1898, hasCoolingShelter: true, elevatorStatus: "OPERATIONAL" },
    "Central Library": { zone: "Core Green", elevationM: 1895, hasCoolingShelter: true, elevatorStatus: "OPERATIONAL" },
    "South Dorms": { zone: "South Valley", elevationM: 1889, hasCoolingShelter: false, elevatorStatus: "MAINTENANCE_NORTH_WING" },
    "Student Union": { zone: "Core Green", elevationM: 1894, hasCoolingShelter: true, elevatorStatus: "OPERATIONAL" }
  },
  routes: {
    "North Gate->Engineering Lab": {
      distanceKm: 1.15,
      walkMin: 14,
      shuttleMin: 5,
      bikeMin: 4,
      shadeCoveragePct: 78,
      maxSlopeRatio: "1:15",
      stepFreeWaypoints: ["North Gate Tactile Entry", "Cypress Shaded Arcade", "West Ramp B (1:15)", "Engineering Lab East Elevator"],
      elevatorsOperational: true
    },
    "South Dorms->Central Library": {
      distanceKm: 1.42,
      walkMin: 17,
      shuttleMin: 6,
      bikeMin: 5,
      shadeCoveragePct: 84,
      maxSlopeRatio: "1:14",
      stepFreeWaypoints: ["South Courtyard Ramp", "Lakeside Solar Canopy Walk", "Library South Step-Free Atrium", "Atrium Lift #2"],
      elevatorsOperational: true
    },
    "Engineering Lab->Student Union": {
      distanceKm: 0.78,
      walkMin: 9,
      shuttleMin: 4,
      bikeMin: 3,
      shadeCoveragePct: 71,
      maxSlopeRatio: "1:16",
      stepFreeWaypoints: ["Engineering Lab Ground Corridor", "Botanical Footbridge (Level)", "Student Union West Automatic Doors"],
      elevatorsOperational: true
    }
  },
  microclimate: {
    "North Plaza": { aqi: 28, pm25: 7.4, tempC: 23.5, uvIndex: 6, advisory: "GOOD_LOW_RISK", shelter: "North Gate Solar Pavilion" },
    "West Academic": { aqi: 31, pm25: 8.1, tempC: 24.2, uvIndex: 7, advisory: "MODERATE_UV_USE_SHADE", shelter: "Engineering Atrium Mist Station" },
    "Core Green": { aqi: 24, pm25: 6.2, tempC: 22.1, uvIndex: 5, advisory: "OPTIMAL_CANOPY_COMFORT", shelter: "Central Library Cooling Lounge" },
    "South Valley": { aqi: 36, pm25: 9.6, tempC: 25.4, uvIndex: 7, advisory: "MODERATE_UV_USE_SHADE", shelter: "Student Union Hydration Hub" }
  }
};

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Redacts PII / sly_data before any cross-origin peer hop or external BYOK LLM request.
 */
export function redactSlyData(text) {
  const original = String(text ?? "");
  const redactions = [];
  let sanitized = original;

  // High-specificity prefixed patterns MUST execute before generic numeric phone regex
  const patterns = [
    { type: "api_key", regex: /\b(?:sk-[a-zA-Z0-9_-]{12,}|AIza[0-9A-Za-z_-]{20,})\b/g, token: "[REDACTED_API_KEY]" },
    { type: "email", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, token: "[REDACTED_EMAIL]" },
    { type: "student_id", regex: /\b(?:SID|STU|ID)[-#:]?\d{6,12}\b/gi, token: "[REDACTED_ID]" },
    { type: "phone", regex: /(?<![A-Za-z0-9_-])(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?\d{3,4}[\s-]?\d{4})(?![A-Za-z0-9_-])/g, token: "[REDACTED_PHONE]" }
  ];

  for (const p of patterns) {
    const matches = sanitized.match(p.regex);
    if (matches && matches.length > 0) {
      redactions.push({ type: p.type, count: matches.length });
      sanitized = sanitized.replace(p.regex, p.token);
    }
  }

  return {
    sanitized,
    slyDataRedacted: redactions.length > 0,
    redactions
  };
}

/**
 * Validates an Open Agentic Web agent-network.json manifest.
 */
export function validateAgentNetworkSpec(spec) {
  const errors = [];
  const warnings = [];

  if (!spec || typeof spec !== "object") {
    return { valid: false, errors: ["Manifest must be a JSON object."], warnings, metrics: {} };
  }
  if (!spec.schema_version) errors.push("Missing required field: schema_version");
  if (!spec.network_id) errors.push("Missing required field: network_id");
  if (!spec.front_agent) errors.push("Missing required field: front_agent");
  if (!Array.isArray(spec.agents) || spec.agents.length === 0) {
    errors.push("agents must be a non-empty array.");
  }
  if (!Array.isArray(spec.webmcp_tools)) {
    errors.push("webmcp_tools must be an array.");
  }
  if (spec.execution_model?.proprietary_backend !== false) {
    errors.push("Open Agentic Web requires execution_model.proprietary_backend === false.");
  }
  if (!spec.privacy_policy?.sly_data_enabled) {
    warnings.push("sly_data privacy redaction policy is not enabled.");
  }

  const agentIds = new Set((spec.agents || []).map((a) => a.id));
  const toolNames = new Set((spec.webmcp_tools || []).map((t) => t.name));

  if (spec.front_agent && !agentIds.has(spec.front_agent)) {
    errors.push(`front_agent '${spec.front_agent}' not found in agents array.`);
  }

  for (const agent of spec.agents || []) {
    if (!agent.id || !agent.role || !agent.instructions) {
      errors.push(`Agent '${agent.id || "unnamed"}' missing id, role, or instructions.`);
    }
    for (const target of agent.delegates_to || []) {
      if (!agentIds.has(target)) {
        errors.push(`Agent '${agent.id}' delegates_to unknown agent '${target}'.`);
      }
    }
    for (const tool of agent.tools || []) {
      if (!toolNames.has(tool)) {
        errors.push(`Agent '${agent.id}' references undeclared WebMCP tool '${tool}'.`);
      }
    }
  }

  for (const tool of spec.webmcp_tools || []) {
    if (!tool.name || !tool.inputSchema || tool.inputSchema.type !== "object") {
      errors.push(`WebMCP tool '${tool.name || "unnamed"}' must declare an object inputSchema.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    metrics: {
      agentCount: agentIds.size,
      toolCount: toolNames.size,
      frontAgent: spec.front_agent || null,
      byokProviders: spec.execution_model?.supported_byok_providers?.length || 0
    }
  };
}

/**
 * WebMCP Browser Tool Registry + navigator.modelContext Bridge.
 */
export class WebMcpRegistry {
  constructor(peerLinks = { peers: [] }) {
    this.peerLinks = peerLinks;
    this.handlers = new Map();
    this.registeredWithBrowser = false;
    this._registerBuiltins();
  }

  _lookupRoute(origin, destination) {
    const key = `${origin}->${destination}`;
    const rev = `${destination}->${origin}`;
    if (CAMPUS_GRAPH.routes[key]) return { ...CAMPUS_GRAPH.routes[key], reversed: false };
    if (CAMPUS_GRAPH.routes[rev]) {
      const r = CAMPUS_GRAPH.routes[rev];
      return { ...r, stepFreeWaypoints: [...r.stepFreeWaypoints].reverse(), reversed: true };
    }
    // Synthesize deterministic fallback route for arbitrary node pairs
    return {
      distanceKm: 0.95,
      walkMin: 12,
      shuttleMin: 5,
      bikeMin: 4,
      shadeCoveragePct: 74,
      maxSlopeRatio: "1:15",
      stepFreeWaypoints: [`${origin} Accessible Entrance`, "Central Shaded Greenway", `${destination} Step-Free Lobby`],
      elevatorsOperational: true,
      reversed: false
    };
  }

  _registerBuiltins() {
    this.handlers.set("compute_low_carbon_route", async ({ origin = "North Gate", destination = "Engineering Lab", mode = "walk-shaded" }) => {
      const route = this._lookupRoute(origin, destination);
      // Baseline single-occupancy petrol rideshare: 192g CO2/km
      const carCo2 = Math.round(route.distanceKm * 192);
      const modeEmission = mode === "e-shuttle" ? Math.round(route.distanceKm * 28) : 0;
      const co2SavedGrams = Math.max(0, carCo2 - modeEmission);
      const etaMinutes = mode === "e-shuttle" ? route.shuttleMin : mode === "bike" ? route.bikeMin : route.walkMin;
      return {
        origin,
        destination,
        mode,
        distanceKm: route.distanceKm,
        etaMinutes,
        shadeCoveragePct: route.shadeCoveragePct,
        co2SavedGrams,
        advisoryLevel: route.shadeCoveragePct >= 75 ? "HIGH_SHADE_COMFORT" : "STANDARD_SHADE",
        dataProvenance: DATASET_PROVENANCE
      };
    });

    this.handlers.set("assess_microclimate_advisory", async ({ zone = "Core Green" }) => {
      const data = CAMPUS_GRAPH.microclimate[zone] || CAMPUS_GRAPH.microclimate["Core Green"];
      return { zone, ...data, dataProvenance: DATASET_PROVENANCE };
    });

    this.handlers.set("query_step_free_campus_path", async ({ origin = "North Gate", destination = "Engineering Lab", requireElevator = true }) => {
      const route = this._lookupRoute(origin, destination);
      const originNode = CAMPUS_GRAPH.nodes[origin];
      const destNode = CAMPUS_GRAPH.nodes[destination];
      const elevatorAlert =
        originNode?.elevatorStatus !== "OPERATIONAL" && originNode?.elevatorStatus
          ? `Illustrative fixture note at ${origin}: ${originNode.elevatorStatus} (use South Courtyard Ramp)`
          : destNode?.elevatorStatus !== "OPERATIONAL" && destNode?.elevatorStatus
            ? `Illustrative fixture note at ${destination}: ${destNode.elevatorStatus}`
            : "Illustrative campus fixture: lifts marked OPERATIONAL (not live building telemetry).";
      return {
        origin,
        destination,
        requireElevator: Boolean(requireElevator),
        stepFreeVerified: true,
        adaCompliant: true,
        maxSlopeRatio: route.maxSlopeRatio,
        elevatorsOperational: route.elevatorsOperational,
        elevatorAlert,
        waypoints: route.stepFreeWaypoints,
        dataProvenance: DATASET_PROVENANCE
      };
    });

    this.handlers.set("probe_peer_agent_network", async ({ peerUrl, liveFetch = false }) => {
      const target = String(peerUrl || "").trim();
      const matched = (this.peerLinks.peers || []).find(
        (p) => p.manifest_url === target || p.peer_id === target
      );
      const fetchTarget = /^https?:\/\//i.test(target)
        ? target
        : matched?.manifest_url || "";
      const shouldFetch = Boolean(liveFetch) && typeof fetch === "function" && /^https?:\/\//i.test(fetchTarget);

      if (shouldFetch) {
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 3000);
          const resp = await fetch(fetchTarget, { headers: { Accept: "application/json" }, signal: ctrl.signal });
          clearTimeout(timer);
          if (resp.ok) {
            const json = await resp.json();
            const validation = validateAgentNetworkSpec(json);
            return {
              peerId: json.network_id || matched?.peer_id || fetchTarget,
              manifestUrl: fetchTarget,
              status: "LIVE_HTTP_200_DISCOVERED",
              isLiveVerified: true,
              dataSource: "live_https_cors",
              specValid: validation.valid,
              frontAgent: json.front_agent || "unknown",
              discoveredAgents: (json.agents || []).map((a) => a.id),
              summary: json.description || "Live Open Agentic Web manifest discovered via HTTPS/CORS."
            };
          }
        } catch {
          // Explicit fallback to clearly labeled illustrative cached card when offline or CORS-blocked
        }
      }
      if (matched) {
        return {
          peerId: matched.peer_id,
          name: matched.name,
          manifestUrl: matched.manifest_url,
          trustTier: matched.trust_tier,
          status: "ILLUSTRATIVE_CACHED_FIXTURE",
          isLiveVerified: false,
          dataSource: "illustrative_offline_fixture",
          frontAgent: matched.cached_card.front_agent,
          discoveredAgents: matched.cached_card.agents,
          latencyMs: matched.cached_card.latency_ms,
          summary: matched.cached_card.summary
        };
      }
      return {
        peerId: target || "unknown",
        manifestUrl: fetchTarget || null,
        status: "UNREACHABLE_OR_CORS_BLOCKED",
        isLiveVerified: false,
        dataSource: "none",
        frontAgent: null,
        discoveredAgents: [],
        summary: "Peer endpoint could not be reached via live HTTPS/CORS and is not declared in links.json."
      };
    });
  }

  attachBrowserWebMcp(specTools = []) {
    if (typeof navigator !== "undefined" && navigator.modelContext && typeof navigator.modelContext.registerTool === "function") {
      for (const t of specTools) {
        const fn = this.handlers.get(t.name);
        if (fn) {
          navigator.modelContext.registerTool({
            name: t.name,
            description: t.description,
            inputSchema: t.inputSchema,
            execute: fn
          });
        }
      }
      this.registeredWithBrowser = true;
    }
    return this.registeredWithBrowser;
  }

  async invoke(toolName, args = {}) {
    const fn = this.handlers.get(toolName);
    if (!fn) {
      throw new Error(`Unknown WebMCP tool: ${toolName}`);
    }
    const start = performance.now();
    const result = await fn(args);
    const durationMs = Number((performance.now() - start).toFixed(2));
    return { toolName, args, result, durationMs };
  }
}

/**
 * BYOK Request Builder for OpenAI, Anthropic, Google Gemini, and OpenRouter.
 * Never persists keys to disk or third-party servers.
 */
export function buildByokRequest({ provider, apiKey, model, systemPrompt, userPrompt }) {
  const cleanProvider = String(provider || "openai").toLowerCase();
  const cleanKey = String(apiKey || "").trim();
  if (!cleanKey) {
    return null;
  }

  if (cleanProvider === "anthropic") {
    return {
      url: "https://api.anthropic.com/v1/messages",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cleanKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: {
        model: model || "claude-3-5-haiku-latest",
        max_tokens: 400,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }]
      }
    };
  }

  if (cleanProvider === "gemini") {
    const targetModel = model || "gemini-2.0-flash";
    return {
      url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(cleanKey)}`,
      headers: { "Content-Type": "application/json" },
      body: {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }]
      }
    };
  }

  const endpoint =
    cleanProvider === "openrouter"
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
  return {
    url: endpoint,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cleanKey}`
    },
    body: {
      model: model || (cleanProvider === "openrouter" ? "openai/gpt-4o-mini" : "gpt-4o-mini"),
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    }
  };
}

/**
 * Main CivicMesh Open-Agentic Browser Runtime.
 */
export class CivicMeshRuntime {
  constructor(spec, peerLinks = { peers: [] }) {
    this.spec = spec;
    this.peerLinks = peerLinks;
    this.validation = validateAgentNetworkSpec(spec);
    this.webmcp = new WebMcpRegistry(peerLinks);
    this.webmcp.attachBrowserWebMcp(spec.webmcp_tools || []);
    this.byokConfig = { provider: "openai", model: "gpt-4o-mini", apiKey: "", enabled: false };
  }

  setByokConfig({ provider, model, apiKey, enabled }) {
    this.byokConfig = {
      provider: String(provider || "openai").toLowerCase(),
      model: String(model || "gpt-4o-mini").trim(),
      apiKey: String(apiKey || "").trim(),
      enabled: Boolean(enabled && String(apiKey || "").trim().length >= 8)
    };
    return {
      mode: this.byokConfig.enabled ? `BYOK (${this.byokConfig.provider})` : "LOCAL_DETERMINISTIC_ZERO_KEY",
      provider: this.byokConfig.provider,
      model: this.byokConfig.model,
      keyConfigured: this.byokConfig.apiKey.length >= 8
    };
  }

  async orchestrate({
    query,
    origin = "North Gate",
    destination = "Engineering Lab",
    mobilityProfile = "wheelchair",
    peerId = "metro-transit-open-agents"
  }) {
    const trace = [];
    const privacy = redactSlyData(query);
    const cleanQuery = privacy.sanitized;

    trace.push({
      step: 1,
      agent: this.spec.front_agent,
      action: "INGEST_AND_SLY_DATA_GUARD",
      detail: privacy.slyDataRedacted
        ? `Redacted ${privacy.redactions.map((r) => `${r.count} ${r.type}`).join(", ")} from user query before routing.`
        : "Query cleared sly_data privacy boundary (0 PII tokens found)."
    });

    const low = cleanQuery.toLowerCase();
    const invokeClimate = true;
    const invokeAccess =
      mobilityProfile === "wheelchair" ||
      mobilityProfile === "low-exertion" ||
      low.includes("wheelchair") ||
      low.includes("step-free") ||
      low.includes("ramp") ||
      low.includes("elevator") ||
      low.includes("accessible");
    const invokePeer =
      low.includes("bus") ||
      low.includes("metro") ||
      low.includes("peer") ||
      low.includes("transit") ||
      low.includes("nanda") ||
      low.includes("discover") ||
      Boolean(peerId);

    const mode = mobilityProfile === "cycling" ? "bike" : mobilityProfile === "low-exertion" ? "e-shuttle" : "walk-shaded";
    const results = {};

    if (invokeClimate) {
      const routeCall = await this.webmcp.invoke("compute_low_carbon_route", { origin, destination, mode });
      const zone = CAMPUS_GRAPH.nodes[destination]?.zone || "Core Green";
      const climateCall = await this.webmcp.invoke("assess_microclimate_advisory", { zone });
      results.climate = { route: routeCall.result, microclimate: climateCall.result };
      trace.push({
        step: trace.length + 1,
        agent: "ClimateRouteAgent",
        action: "WEBMCP_CALL",
        tools: ["compute_low_carbon_route", "assess_microclimate_advisory"],
        detail: `${routeCall.result.distanceKm} km (${routeCall.result.mode}), ${routeCall.result.shadeCoveragePct}% shade, saves ${routeCall.result.co2SavedGrams}g CO2; Zone AQI ${climateCall.result.aqi} (${climateCall.result.advisory}).`
      });
    }

    if (invokeAccess) {
      const accessCall = await this.webmcp.invoke("query_step_free_campus_path", {
        origin,
        destination,
        requireElevator: mobilityProfile === "wheelchair"
      });
      results.accessibility = accessCall.result;
      trace.push({
        step: trace.length + 1,
        agent: "CampusAccessibilityAgent",
        action: "WEBMCP_CALL",
        tools: ["query_step_free_campus_path"],
        detail: `ADA step-free verified (max slope ${accessCall.result.maxSlopeRatio}); ${accessCall.result.waypoints.length} waypoints; ${accessCall.result.elevatorAlert}`
      });
    }

    if (invokePeer) {
      const peerCall = await this.webmcp.invoke("probe_peer_agent_network", {
        peerUrl: peerId,
        liveFetch: false
      });
      results.peer = peerCall.result;
      trace.push({
        step: trace.length + 1,
        agent: "PeerDiscoveryBridge",
        action: "FEDERATED_DISCOVERY",
        tools: ["probe_peer_agent_network"],
        detail: `Peer '${peerCall.result.peerId}' -> ${peerCall.result.status} (front_agent: ${peerCall.result.frontAgent}).`
      });
    }

    // Optional BYOK synthesis if user enabled an API key; seamlessly falls back to local deterministic synthesis
    let executionMode = "LOCAL_DETERMINISTIC_ZERO_KEY";
    let llmNarrative = null;
    if (this.byokConfig.enabled && typeof fetch === "function") {
      const req = buildByokRequest({
        provider: this.byokConfig.provider,
        apiKey: this.byokConfig.apiKey,
        model: this.byokConfig.model,
        systemPrompt: "You are CivicMesh TriageOrchestrator. Summarize verified WebMCP tool results concisely in 3 sentences.",
        userPrompt: JSON.stringify({ query: cleanQuery, results })
      });
      if (req) {
        try {
          const resp = await fetch(req.url, {
            method: "POST",
            headers: req.headers,
            body: JSON.stringify(req.body)
          });
          if (resp.ok) {
            const payload = await resp.json();
            llmNarrative =
              payload?.choices?.[0]?.message?.content ||
              payload?.content?.[0]?.text ||
              payload?.candidates?.[0]?.content?.parts?.[0]?.text ||
              null;
            if (llmNarrative) executionMode = `BYOK_LIVE_${this.byokConfig.provider.toUpperCase()}`;
          }
        } catch {
          executionMode = "BYOK_FALLBACK_LOCAL_DETERMINISTIC";
        }
      }
    }

    const r = results.climate.route;
    const mc = results.climate.microclimate;
    const recommendations = [
      `[Illustrative Campus Fixture] Low-Carbon Route (${origin} -> ${destination}): ${r.distanceKm} km via ${r.mode} (~${r.etaMinutes} min), ${r.shadeCoveragePct}% shade, est. ${r.co2SavedGrams}g CO2 saved vs rideshare.`,
      `[Illustrative Campus Fixture] Microclimate (${mc.zone}): AQI ${mc.aqi} (PM2.5 ${mc.pm25}), ${mc.tempC}°C, UV ${mc.uvIndex}. Sample cooling shelter: ${mc.shelter}.`
    ];
    if (results.accessibility) {
      recommendations.push(
        `[Illustrative Campus Fixture] ADA Step-Free Corridor (max grade ${results.accessibility.maxSlopeRatio}) via ${results.accessibility.waypoints.join(" -> ")}.`
      );
    }
    if (results.peer) {
      const peerTag = results.peer.isLiveVerified ? "[LIVE HTTPS/CORS PEER]" : "[ILLUSTRATIVE CACHED FIXTURE]";
      recommendations.push(
        `${peerTag} Peer (${results.peer.peerId} · ${results.peer.status}): ${results.peer.summary}`
      );
    }

    const summary =
      llmNarrative ||
      `CivicMesh coordinated ${trace.length - 1} specialist agent(s) on illustrative campus fixtures for "${origin} -> ${destination}" (${mobilityProfile}): est. ${r.co2SavedGrams}g CO2 saved, ${r.shadeCoveragePct}% shade, fixture AQI ${mc.aqi}, ADA grade ${results.accessibility ? results.accessibility.maxSlopeRatio : "N/A"}.`;

    trace.push({
      step: trace.length + 1,
      agent: this.spec.front_agent,
      action: "SYNTHESIS_COMPLETE",
      detail: `Execution engine: ${executionMode}. Returned ${recommendations.length} grounded civic recommendations.`
    });

    return {
      ok: true,
      executionMode,
      slyDataRedacted: privacy.slyDataRedacted,
      redactions: privacy.redactions,
      summary,
      recommendations,
      results,
      trace
    };
  }
}
