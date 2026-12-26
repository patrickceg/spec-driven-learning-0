// @vitest-environment happy-dom
import { describe, expect, it, beforeEach } from "vitest";
import {
  showUnsupportedMessage,
  hideUnsupportedMessage,
  showLoadingIndicator,
  hideLoadingIndicator,
  showConnectPrompt,
  hideConnectPrompt,
  showReconnectPrompt,
  hideReconnectPrompt,
  setupControllerPromptLifecycle,
} from "../../src/ui/prompts";

// Requirements-message rendering per contracts/platform-support.md §3 and
// plan.md ASVS checkpoint 1.2.1/3.2.2: safe DOM rendering — textContent
// only, no HTML concatenation.

const MESSAGE_TITLE = "Unsupported platform";
const MESSAGE_BODY =
  "This game requires a Chromium-based browser on Linux with WebGPU enabled. " +
  "Please open this page in Chromium on Linux, and ensure WebGPU is available " +
  "(see the project README for enablement flags).";

describe("unsupported-platform message (contracts/platform-support.md §3)", () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  it("makes the message container visible", () => {
    showUnsupportedMessage(container);
    expect(container.classList.contains("visible")).toBe(true);
  });

  it("states all three requirements: Chromium, Linux, WebGPU", () => {
    showUnsupportedMessage(container);
    const text = container.textContent ?? "";
    expect(text).toContain("Chromium");
    expect(text).toContain("Linux");
    expect(text).toContain("WebGPU");
  });

  it("shows the exact required message content", () => {
    showUnsupportedMessage(container);
    expect(container.textContent).toContain(MESSAGE_TITLE);
    expect(container.textContent).toContain(MESSAGE_BODY);
  });

  it("is visible without any controller or input interaction", () => {
    showUnsupportedMessage(container);
    // The message must be present in the DOM immediately after the call —
    // no user event or focus is required to make it appear.
    expect(container.querySelector(".message")).not.toBeNull();
  });

  it("renders safely: no HTML is injected, only text nodes", () => {
    showUnsupportedMessage(container);
    // Safe DOM rendering (ASVS 1.2.1/3.2.2): every rendered element uses
    // textContent, so no markup from the message strings ever executes.
    const message = container.querySelector(".message");
    expect(message).not.toBeNull();
    expect(message!.querySelector("script")).toBeNull();
    // No raw HTML concatenation: the title and body must be text, so the
    // container's innerHTML can never contain unparsed message markup.
    const h1 = message!.querySelector("h1");
    expect(h1?.textContent).toBe(MESSAGE_TITLE);
    const p = message!.querySelector("p");
    expect(p?.textContent).toBe(MESSAGE_BODY);
  });

  it("replaces previous content instead of stacking duplicates", () => {
    showUnsupportedMessage(container);
    showUnsupportedMessage(container);
    expect(container.querySelectorAll(".message")).toHaveLength(1);
  });

  it("hideUnsupportedMessage hides the container again", () => {
    showUnsupportedMessage(container);
    hideUnsupportedMessage(container);
    expect(container.classList.contains("visible")).toBe(false);
  });
});

describe("loading indicator (contracts/platform-support.md §2)", () => {
  let indicator: HTMLElement;

  beforeEach(() => {
    indicator = document.createElement("div");
    document.body.appendChild(indicator);
  });

  it("show/hide toggles visibility", () => {
    showLoadingIndicator(indicator);
    expect(indicator.classList.contains("visible")).toBe(true);
    hideLoadingIndicator(indicator);
    expect(indicator.classList.contains("visible")).toBe(false);
  });
});

// Controller connect/reconnect prompts per contracts/input-mapping.md §1:
// `gamepadconnected` hides the connect prompt; `gamepaddisconnected`
// mid-encounter shows the reconnect prompt. Safe DOM rendering per plan.md
// ASVS checkpoint 1.2.1/3.2.2.

describe("connect/reconnect prompts (contracts/input-mapping.md §1)", () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  it("shows a connect prompt when no controller is connected", () => {
    showConnectPrompt(container);
    expect(container.classList.contains("visible")).toBe(true);
    expect(container.textContent).toContain("Xbox controller");
  });

  it("hides the connect prompt on the gamepadconnected event", () => {
    showConnectPrompt(container);
    setupControllerPromptLifecycle(container);
    window.dispatchEvent(new Event("gamepadconnected"));
    expect(container.classList.contains("visible")).toBe(false);
  });

  it("shows the reconnect prompt when the controller disconnects mid-encounter", () => {
    setupControllerPromptLifecycle(container);
    window.dispatchEvent(new Event("gamepaddisconnected"));
    expect(container.classList.contains("visible")).toBe(true);
    expect(container.textContent).toContain("reconnect");
  });

  it("hides the reconnect prompt when the controller reconnects", () => {
    setupControllerPromptLifecycle(container);
    window.dispatchEvent(new Event("gamepaddisconnected"));
    window.dispatchEvent(new Event("gamepadconnected"));
    expect(container.classList.contains("visible")).toBe(false);
  });

  it("hideConnectPrompt/hideReconnectPrompt hide the container directly", () => {
    showConnectPrompt(container);
    hideConnectPrompt(container);
    expect(container.classList.contains("visible")).toBe(false);
    showReconnectPrompt(container);
    expect(container.classList.contains("visible")).toBe(true);
    hideReconnectPrompt(container);
    expect(container.classList.contains("visible")).toBe(false);
  });

  it("renders safely: textContent only, no HTML injection", () => {
    showConnectPrompt(container);
    showReconnectPrompt(container);
    expect(container.querySelector("script")).toBeNull();
    const paragraphs = container.querySelectorAll("p");
    expect(paragraphs.length).toBeGreaterThan(0);
    for (const p of Array.from(paragraphs)) {
      // Safe rendering: element content is a single text node.
      expect(p.childNodes.length).toBe(1);
      expect(p.childNodes[0]?.nodeType).toBe(Node.TEXT_NODE);
    }
  });

  it("replaces previous prompt content instead of stacking", () => {
    showConnectPrompt(container);
    showReconnectPrompt(container);
    expect(container.querySelectorAll(".controller-prompt")).toHaveLength(1);
  });
});
