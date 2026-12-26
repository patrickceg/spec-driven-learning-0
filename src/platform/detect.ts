// Platform detection gate (src/platform/detect.ts per contracts/platform-support.md).
// Checks are evaluated at bootstrap, in order:
//   1. WebGPU available — navigator.gpu exists AND requestAdapter() non-null
//   2. Chromium-based browser — userAgentData.brands with UA fallback
//   3. Linux platform — userAgentData.platform with UA fallback
// All three MUST pass; there is NO silent WebGL fallback (the renderer is
// only created after this gate passes).

export interface NavigatorBrand {
  brand: string;
  version: string;
}

export interface UserAgentData {
  brands: NavigatorBrand[];
  platform: string;
}

/** The slice of `navigator` the detection checks depend on (mockable in tests). */
export interface PlatformEnvironment {
  gpu?: { requestAdapter(): Promise<unknown> };
  userAgentData?: UserAgentData;
  userAgent: string;
}

export type FailedCheck = "webgpu" | "chromium" | "linux";

export interface PlatformGateResult {
  supported: boolean;
  /** The first failed check, in evaluation order; undefined when supported. */
  failedCheck?: FailedCheck;
}

const CHROMIUM_BRANDS = new Set(["Chromium", "Google Chrome", "Microsoft Edge"]);

/** Check 1: WebGPU available (contracts/platform-support.md §1). */
export async function checkWebgpu(env: PlatformEnvironment): Promise<boolean> {
  if (!env.gpu) {
    return false;
  }
  try {
    const adapter = await env.gpu.requestAdapter();
    return adapter !== null && adapter !== undefined;
  } catch {
    return false;
  }
}

/** Check 2: Chromium-based browser (contracts/platform-support.md §1). */
export function checkChromium(env: PlatformEnvironment): boolean {
  if (env.userAgentData) {
    return env.userAgentData.brands.some((brand) => CHROMIUM_BRANDS.has(brand.brand));
  }
  // UA fallback: Chrome/<digits> and not Firefox, not Safari-without-Chrome.
  const ua = env.userAgent;
  if (/Firefox\//.test(ua)) {
    return false;
  }
  if (/Safari/.test(ua) && !/Chrome/.test(ua)) {
    return false;
  }
  return /Chrome\/\d/.test(ua);
}

/** Check 3: Linux platform (contracts/platform-support.md §1). */
export function checkLinux(env: PlatformEnvironment): boolean {
  if (env.userAgentData) {
    return env.userAgentData.platform === "Linux";
  }
  return /Linux/.test(env.userAgent);
}

/** Run all three checks in order; the first failure is reported. */
export async function runPlatformGate(env: PlatformEnvironment): Promise<PlatformGateResult> {
  if (!(await checkWebgpu(env))) {
    return { supported: false, failedCheck: "webgpu" };
  }
  if (!checkChromium(env)) {
    return { supported: false, failedCheck: "chromium" };
  }
  if (!checkLinux(env)) {
    return { supported: false, failedCheck: "linux" };
  }
  return { supported: true };
}

/** Collect the detection environment from the real `navigator`. */
export function getBrowserEnvironment(): PlatformEnvironment {
  const nav = navigator as Navigator & {
    gpu?: PlatformEnvironment["gpu"];
    userAgentData?: UserAgentData;
  };
  return {
    gpu: nav.gpu,
    userAgentData: nav.userAgentData,
    userAgent: nav.userAgent,
  };
}
