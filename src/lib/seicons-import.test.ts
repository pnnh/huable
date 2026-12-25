import { describe, expect, it } from "vitest";
import { seiconsFileKey, seiconsSourceUrl } from "./seicons-import";

describe("seicons import mapping", () => {
  it("maps library path and public svg url", () => {
    expect(seiconsFileKey("fi", "FiActivity")).toBe("fi/FiActivity.svg");
    expect(seiconsSourceUrl("react-icons", "fi", "FiActivity")).toBe(
      "https://files.seicons.huable.xyz/icons/react-icons/fi/FiActivity.svg",
    );
  });
});
