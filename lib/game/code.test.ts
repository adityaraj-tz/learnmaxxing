import { normalizeGameCode, isValidGameCode } from "./code";
test.each([["k7q 2px", "K7Q2PX"], ["k7q-2px", "K7Q2PX"], ["  K7Q2PX ", "K7Q2PX"]])("normalizes %p", (i, o) =>
  expect(normalizeGameCode(i)).toBe(o));
test("valid code", () => expect(isValidGameCode("K7Q2PX")).toBe(true));
test.each(["K7Q2P0", "K7Q2PO", "K7Q2PI", "K7Q2PL", "K7Q2P1", "K7Q2P", "K7Q2PXX", ""])("rejects %p", (c) =>
  expect(isValidGameCode(c)).toBe(false));
