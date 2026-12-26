import { contrastRatio } from "./contrast";
import { TEXT_PAIRS } from "./palette";

test("white on black is 21:1", () => {
  expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
});
test("a colour on itself is 1:1", () => {
  expect(contrastRatio("#3a1f7a", "#3a1f7a")).toBeCloseTo(1, 5);
});
test("spec 05 originals fail, so the correction is needed", () => {
  expect(contrastRatio("#ffffff", "#12b5a5")).toBeLessThan(3);
  expect(contrastRatio("#ffffff", "#ff5d73")).toBeLessThan(3);
});
test.each(TEXT_PAIRS)("%s on %s passes WCAG AA (>= 4.5)", (fg, bg) => {
  expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
});
