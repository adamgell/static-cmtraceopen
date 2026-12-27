import { describe, expect, it, vi } from "vitest";
import { getStableRelease } from "../src/lib/releases/github";
import { classifyAsset } from "../src/lib/releases/classify";
import release from "./fixtures/release-1.6.4-observed.json";

describe("published 1.6.4 discovery regression", () => {
  it("accepts the exact published stable asset inventory", async () => {
    const fetcher = vi.fn(async () => Response.json(release)) as unknown as typeof fetch;
    const result = await getStableRelease(new Request("https://release-164-regression.example.test/"), fetcher);
    expect(result.tag).toBe("v1.6.4");
    expect(result.assets).toHaveLength(28);
    expect(result.assets.find(asset => asset.name === "CHANGELOG.md")).toMatchObject({
      platform: "cross-platform",
      architecture: "unknown",
      edition: "not-applicable",
      packageType: "changelog",
      deliveryRole: "supporting-file",
    });
  });
  it.each([
    ["appimage-abi-1.6.4.json", "release-evidence"],
    ["macos-trust-1.6.4.json", "release-evidence"],
    ["event-log-export-1.6.4-aarch64-apple-darwin", "headless-exporter"],
    ["event-log-export-1.6.4-x86_64-pc-windows-msvc.exe", "headless-exporter"],
    ["event-log-export-1.6.4-x86_64-unknown-linux-gnu", "headless-exporter"],
  ])("keeps %s in technical files", (name, packageType) => {
    expect(classifyAsset(name)).toMatchObject({ packageType, deliveryRole: "supporting-file", edition: "not-applicable" });
  });
  it.each([
    "CHANGELOG.md.exe",
    "OTHER.md",
    "appimage-abi-1.6.4.json.exe",
    "macos-trust-anything.json",
    "event-log-export-1.6.4-mips-unknown-linux-gnu",
  ])("rejects unsupported technical filename %s", name => {
    expect(classifyAsset(name).packageType).toBe("unknown");
  });
});
