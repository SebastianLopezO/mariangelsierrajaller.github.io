import { describe, expect, it } from "vitest";
import { formatFigure, parseFigure } from "./count-up";

describe("count-up figure parsing and formatting", () => {
  it("parses plain integers, prefixed/suffixed figures, and thousands separators", () => {
    expect(parseFigure("25")).toEqual({ prefix: "", value: 25, separator: "", suffix: "" });
    expect(parseFigure("100%")).toEqual({ prefix: "", value: 100, separator: "", suffix: "%" });
    expect(parseFigure("+35%")).toEqual({ prefix: "+", value: 35, separator: "", suffix: "%" });
    expect(parseFigure("28,541")).toEqual({
      prefix: "",
      value: 28541,
      separator: ",",
      suffix: "",
    });
    expect(parseFigure("1.200+")).toEqual({
      prefix: "",
      value: 1200,
      separator: ".",
      suffix: "+",
    });
  });

  it("ignores decimals and non-numeric labels", () => {
    expect(parseFigure("99.9%")).toBeNull();
    expect(parseFigure("NetSuite")).toBeNull();
  });

  it("formats grouped integers with the original separator", () => {
    expect(formatFigure(28541, ",")).toBe("28,541");
    expect(formatFigure(1200, ".")).toBe("1.200");
    expect(formatFigure(42, "")).toBe("42");
  });
});
