import { describe, expect, it } from "vitest";
import {
  checkWebgpu,
  checkChromium,
  checkLinux,
  runPlatformGate,
  type PlatformEnvironment,
} from "../../src/platform/detect";

// Platform detection per contracts/platform-support.md §1 and §4:
// pure check functions, unit-tested with mocked `navigator` objects, each
// check passing/failing INDEPENDENTLY. Checks evaluated in order:
// 1. WebGPU (navigator.gpu + requestAdapter() non-null)
// 2. Chromium (userAgentData.brands, UA fallback)
// 3. Linux (userAgentData.platform, UA fallback)

const chromiumBrands = [
  { brand: "Chromium", version: "140" },
  { brand: "Google Chrome", version: "140" },
];

function linuxChromiumEnv(overrides: Partial<PlatformEnvironment> = {}): PlatformEnvironment {
  return {
    gpu: { requestAdapter: async () => ({}) },
    userAgentData: { brands: chromiumBrands, platform: "Linux" },
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
    ...overrides,
  };
}

describe("checkWebgpu (contracts/platform-support.md §1 check 1)", () => {
  it("passes when navigator.gpu exists and requestAdapter() resolves non-null", async () => {
    expect(await checkWebgpu(linuxChromiumEnv())).toBe(true);
  });

  it("fails when navigator.gpu is missing", async () => {
    expect(await checkWebgpu(linuxChromiumEnv({ gpu: undefined }))).toBe(false);
  });

  it("fails when requestAdapter() resolves null", async () => {
    expect(await checkWebgpu(linuxChromiumEnv({ gpu: { requestAdapter: async () => null } }))).toBe(
      false,
    );
  });

  it("fails when requestAdapter() rejects", async () => {
    expect(
      await checkWebgpu(linuxChromiumEnv({ gpu: { requestAdapter: async () => Promise.reject(new Error("no adapter")) } })),
    ).toBe(false);
  });
});

describe("checkChromium (contracts/platform-support.md §1 check 2)", () => {
  it("passes when brands include a Chromium brand", () => {
    expect(checkChromium(linuxChromiumEnv())).toBe(true);
  });

  it("passes for Microsoft Edge brand", () => {
    expect(
      checkChromium(
        linuxChromiumEnv({
          userAgentData: {
            brands: [{ brand: "Microsoft Edge", version: "140" }],
            platform: "Linux",
          },
        }),
      ),
    ).toBe(true);
  });

  it("fails when brands contain no Chromium brand", () => {
    expect(
      checkChromium(
        linuxChromiumEnv({
          userAgentData: { brands: [{ brand: "Firefox", version: "140" }], platform: "Linux" },
        }),
      ),
    ).toBe(false);
  });

  it("falls back to navigator.userAgent when userAgentData is missing", () => {
    expect(checkChromium(linuxChromiumEnv({ userAgentData: undefined }))).toBe(true);
  });

  it("UA fallback fails for Firefox user agents", () => {
    expect(
      checkChromium(
        linuxChromiumEnv({
          userAgentData: undefined,
          userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
        }),
      ),
    ).toBe(false);
  });

  it("UA fallback fails for Safari user agents without Chrome", () => {
    expect(
      checkChromium(
        linuxChromiumEnv({
          userAgentData: undefined,
          userAgent:
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
        }),
      ),
    ).toBe(false);
  });
});

describe("checkLinux (contracts/platform-support.md §1 check 3)", () => {
  it("passes when userAgentData.platform is Linux", () => {
    expect(checkLinux(linuxChromiumEnv())).toBe(true);
  });

  it("fails when userAgentData.platform is Windows", () => {
    expect(
      checkLinux(
        linuxChromiumEnv({
          userAgentData: { brands: chromiumBrands, platform: "Windows" },
        }),
      ),
    ).toBe(false);
  });

  it("falls back to Linux in the UA string when userAgentData is missing", () => {
    expect(checkLinux(linuxChromiumEnv({ userAgentData: undefined }))).toBe(true);
  });

  it("UA fallback fails when Linux is absent from the UA string", () => {
    expect(
      checkLinux(
        linuxChromiumEnv({
          userAgentData: undefined,
          userAgent:
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
        }),
      ),
    ).toBe(false);
  });
});

describe("runPlatformGate (all three checks, in order)", () => {
  it("reports supported when all three checks pass", async () => {
    const result = await runPlatformGate(linuxChromiumEnv());
    expect(result.supported).toBe(true);
    expect(result.failedCheck).toBeUndefined();
  });

  it("fails on the WebGPU check alone (Chromium + Linux still pass)", async () => {
    const result = await runPlatformGate(linuxChromiumEnv({ gpu: undefined }));
    expect(result.supported).toBe(false);
    expect(result.failedCheck).toBe("webgpu");
  });

  it("fails on the Chromium check alone (WebGPU + Linux still pass)", async () => {
    const result = await runPlatformGate(
      linuxChromiumEnv({
        userAgentData: { brands: [{ brand: "Firefox", version: "140" }], platform: "Linux" },
      }),
    );
    expect(result.supported).toBe(false);
    expect(result.failedCheck).toBe("chromium");
  });

  it("fails on the Linux check alone (WebGPU + Chromium still pass)", async () => {
    const result = await runPlatformGate(
      linuxChromiumEnv({
        userAgentData: { brands: chromiumBrands, platform: "Windows" },
      }),
    );
    expect(result.supported).toBe(false);
    expect(result.failedCheck).toBe("linux");
  });

  it("reports the FIRST failing check in evaluation order", async () => {
    const result = await runPlatformGate(
      linuxChromiumEnv({
        gpu: undefined,
        userAgentData: { brands: [{ brand: "Firefox", version: "140" }], platform: "Windows" },
      }),
    );
    expect(result.supported).toBe(false);
    expect(result.failedCheck).toBe("webgpu");
  });
});
