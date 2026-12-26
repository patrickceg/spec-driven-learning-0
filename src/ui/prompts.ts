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
