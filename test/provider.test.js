import { resolveOpenAIRequestReasoning } from "openclaw/plugin-sdk/llm";
import { describe, expect, it, vi } from "vitest";
import plugin from "../src/index.js";
import { applyConfig } from "../src/onboard.js";
import { fortytwoHeaders } from "../src/headers.js";
import manifest from "../openclaw.plugin.json" with { type: "json" };
function registered() {
  let provider;
  plugin.register({ registerProvider(p) { provider = p; }, registerModelCatalogProvider() {} });
  return provider;
}
describe("Fortytwo provider", () => {
  it("registers API-key auth and a network-free catalogue", async () => {
    const p = registered();
    expect(p.id).toBe("fortytwo");
    expect(p.auth.some(a => a.id === "api-key")).toBe(true);
    const rows = await p.staticCatalog.run({ config: {}, env: {} });
    expect(rows.provider.models.map(m => [m.id, m.contextWindow, m.maxTokens, m.cost])).toEqual([
      ["fortytwo/laser-blue", 1048576, 393216, { input: 0.225, output: 0.9, cacheRead: 0.004, cacheWrite: 0 }],
      ["deepseek/deepseek-v4.1-flash-1214", 1048576, 393216, { input: 0.15, output: 0.6, cacheRead: 0.003, cacheWrite: 0 }],
      ["qwen/qwen4-35b-a3b", 1048576, 131072, { input: 0.06, output: 0.36, cacheRead: 0.003, cacheWrite: 0 }],
    ]);
    expect(manifest.modelCatalog.discovery.fortytwo).toBe("refreshable");
  });
  it("onboards a connection without copying catalogue rows or replacing an existing default", () => {
    const cfg = applyConfig({ agents: { defaults: { model: { primary: "other/model" } } } });
    expect(cfg.models.providers.fortytwo.models).toEqual([]);
    expect(cfg.agents.defaults.model.primary).toBe("other/model");
    expect(applyConfig({}).agents.defaults.model.primary).toBe("fortytwo/fortytwo/laser-blue");
  });
  it("applies attribution on inference and keeps credentials and cancellation", () => {
    const p = registered(); const stream = vi.fn(() => "stream");
    const signal = new AbortController().signal;
    const wrap = p.wrapStreamFn({ provider: "fortytwo", streamFn: stream });
    expect(wrap.preservesGenericCompatibility).toBe(true);
    expect(wrap({}, {}, { headers: { Authorization: "Bearer synthetic", "X-Title": "override" }, signal })).toBe("stream");
    const options = stream.mock.calls[0][2];
    expect(options.signal).toBe(signal);
    expect(new Headers(options.headers).get("authorization")).toBe("Bearer synthetic");
    expect(new Headers(options.headers).get("x-title")).toBe("OpenClaw");
    expect(new Headers(fortytwoHeaders("http")).get("x-title")).toBe("OpenClaw");
    expect(p.wrapStreamFn({ provider: "other", streamFn: stream })).toBeUndefined();
  });
});

const seed = manifest.modelCatalog.providers.fortytwo;
for (const model of seed.models) {
  it.each(["off", "minimal", "low", "medium", "high", "xhigh", "max"])(
    `${model.id} maps %s to a supported wire effort`, (level) => {
      const expected = level === "off" ? "none" : level;
      expect(model.compat.thinkingLevels).toContain(level);
      expect(model.compat.supportedReasoningEfforts).toContain(expected);
      expect(resolveOpenAIRequestReasoning({
        ...model, provider: "fortytwo", api: seed.api, baseUrl: seed.baseUrl,
      }, level).effort).toBe(expected);
    },
  );
}
