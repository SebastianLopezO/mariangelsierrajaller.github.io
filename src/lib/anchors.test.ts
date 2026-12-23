import { afterEach, describe, expect, it, vi } from "vitest";
import { keepAnchorsInPlace, resolveHashTarget } from "./anchors";

describe("anchors", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    window.history.replaceState(null, "", "/");
    delete document.documentElement.dataset.traveling;
    delete document.documentElement.dataset.traveled;
    vi.restoreAllMocks();
  });

  it("resolves valid URI-encoded element IDs and ignores invalid hashes", () => {
    const section = document.createElement("section");
    section.id = "projects";
    document.body.appendChild(section);

    expect(resolveHashTarget("#projects")).toBe(section);
    expect(resolveHashTarget("#%70rojects")).toBe(section);
    expect(resolveHashTarget("")).toBeNull();
    expect(resolveHashTarget("#missing")).toBeNull();
    expect(resolveHashTarget("#%E0%A4%A")).toBeNull();
  });

  it("intercepts same-page hash link clicks and updates URL history cleanly", () => {
    const target = document.createElement("section");
    target.id = "contact";
    target.tabIndex = -1;
    document.body.appendChild(target);

    const link = document.createElement("a");
    link.href = `${window.location.origin}/#contact`;
    document.body.appendChild(link);

    const scrollBySpy = vi.fn();
    Object.defineProperty(window, "scrollBy", { value: scrollBySpy, configurable: true });

    const stop = keepAnchorsInPlace();
    link.click();

    expect(window.location.hash).toBe("#contact");
    expect(document.documentElement.dataset.traveled).toBe("true");
    stop();
  });
});
