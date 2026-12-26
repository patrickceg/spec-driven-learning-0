// UI prompts (src/ui/prompts.ts per plan.md Project Structure).
// Safe DOM rendering per plan.md ASVS checkpoint 1.2.1/3.2.2: textContent
// only — no HTML concatenation, no innerHTML with markup.

const UNSUPPORTED_TITLE = "Unsupported platform";
const UNSUPPORTED_BODY =
  "This game requires a Chromium-based browser on Linux with WebGPU enabled. " +
  "Please open this page in Chromium on Linux, and ensure WebGPU is available " +
  "(see the project README for enablement flags).";

/**
 * Show the unsupported-platform requirements message
 * (contracts/platform-support.md §3). States all three requirements
 * (Chromium, Linux, WebGPU) regardless of which check failed; visible
 * without any input interaction.
 */
export function showUnsupportedMessage(container: HTMLElement): void {
  // Replace any previous content rather than stacking duplicates.
  container.replaceChildren();

  const message = document.createElement("div");
  message.className = "message";

  const title = document.createElement("h1");
  title.textContent = UNSUPPORTED_TITLE;

  const body = document.createElement("p");
  body.textContent = UNSUPPORTED_BODY;

  message.appendChild(title);
  message.appendChild(body);
  container.appendChild(message);
  container.classList.add("visible");
}

/** Hide the requirements message (e.g. never on the supported path). */
export function hideUnsupportedMessage(container: HTMLElement): void {
  container.classList.remove("visible");
}

/** Show the loading indicator while assets/scene initialize (§2 step 1). */
export function showLoadingIndicator(indicator: HTMLElement): void {
  indicator.classList.add("visible");
}

/** Hide the loading indicator once gameplay begins. */
export function hideLoadingIndicator(indicator: HTMLElement): void {
  indicator.classList.remove("visible");
}

// Controller connect/reconnect prompts (contracts/input-mapping.md §1):
// no controller → connect prompt (game still reaches `playing`); disconnect
// mid-encounter → reconnect prompt. Safe DOM rendering per plan.md ASVS
// checkpoint 1.2.1/3.2.2: textContent only — no HTML concatenation.

// Chromium's Gamepad API hides a pad from getGamepads() until the user
// presses a button on it AFTER page load — so at bootstrap the game cannot
// distinguish "no pad" from "pad connected but idle". The prompt must cover
// both cases (contracts/input-mapping.md §1) and hides on the first
// `gamepadconnected` event.
const CONNECT_PROMPT_TEXT =
  "Connect an Xbox controller to play. If one is already connected, press any button on it.";
const RECONNECT_PROMPT_TEXT =
  "Controller disconnected — reconnect your Xbox controller to continue the encounter.";

function renderControllerPrompt(container: HTMLElement, text: string): void {
  // Replace any previous prompt instead of stacking duplicates.
  container.replaceChildren();

  const prompt = document.createElement("div");
  prompt.className = "controller-prompt";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;

  prompt.appendChild(paragraph);
  container.appendChild(prompt);
  container.classList.add("visible");
}

/** Show the connect-controller prompt (no pad connected; contracts §1). */
export function showConnectPrompt(container: HTMLElement): void {
  renderControllerPrompt(container, CONNECT_PROMPT_TEXT);
}

/** Hide the connect-controller prompt (e.g. pad connected; contracts §1). */
export function hideConnectPrompt(container: HTMLElement): void {
  container.classList.remove("visible");
}

/** Show the reconnect prompt (pad disconnected mid-encounter; contracts §1). */
export function showReconnectPrompt(container: HTMLElement): void {
  renderControllerPrompt(container, RECONNECT_PROMPT_TEXT);
}

/** Hide the reconnect prompt (pad reconnected; contracts §1). */
export function hideReconnectPrompt(container: HTMLElement): void {
  container.classList.remove("visible");
}

/**
 * Wire the prompt lifecycle to the browser's gamepad hot-plug events
 * (contracts/input-mapping.md §1): `gamepadconnected` hides both prompts
 * (input becomes active / resumes automatically); `gamepaddisconnected`
 * shows the reconnect prompt — the encounter cannot continue without a
 * controller.
 */
export function setupControllerPromptLifecycle(container: HTMLElement): void {
  window.addEventListener("gamepadconnected", () => {
    hideConnectPrompt(container);
    hideReconnectPrompt(container);
  });
  window.addEventListener("gamepaddisconnected", () => {
    showReconnectPrompt(container);
  });
}
