import { estimateBrightness } from "../src/utils/brightness.js";

describe("estimateBrightness", () => {
  test("throws error when no pixels provided", () => {
    expect(() => estimateBrightness([])).toThrow("No pixel data provided");
  });

  test("returns low score for dark image", () => {
    const pixels = new Array(1000).fill(10); // very dark
    const score = estimateBrightness(pixels);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThan(20);
  });

  test("returns high score for bright image", () => {
    const pixels = new Array(1000).fill(240); // very bright
    const score = estimateBrightness(pixels);
    expect(score).toBeGreaterThan(70);
    expect(score).toBeLessThanOrEqual(100);
  });

  test("returns mid score for mixed image", () => {
    const pixels = [
      ...new Array(500).fill(20),  // dark
      ...new Array(500).fill(200)  // bright
    ];
    const score = estimateBrightness(pixels);
    expect(score).toBeGreaterThan(20);
    expect(score).toBeLessThan(80);
  });
});
