import { parseAvatarCode, formatAvatarCode, isAvatarCode, randomAvatarCode } from "./code";
test("parses a valid code", () => expect(parseAvatarCode("3-5-1")).toEqual({ colour: 3, face: 5, hat: 1 }));
test.each(["9-0-0", "1-2", " 1-2-3", "1-2-3 ", "a-b-c", "", "01-2-3", null, 123, undefined])(
  "rejects %p", (c) => { expect(parseAvatarCode(c)).toBeNull(); expect(isAvatarCode(c)).toBe(false); });
test("format(parse(x)) round-trips all 512 codes", () => {
  for (let c = 0; c < 8; c++) for (let f = 0; f < 8; f++) for (let h = 0; h < 8; h++) {
    const code = `${c}-${f}-${h}`;
    expect(formatAvatarCode(parseAvatarCode(code)!)).toBe(code);
  }
});
test("random uses the injected source", () => {
  expect(randomAvatarCode(() => 0)).toBe("0-0-0");
  expect(randomAvatarCode(() => 0.9999)).toBe("7-7-7");
});
test("1000 random codes are all valid", () => {
  for (let i = 0; i < 1000; i++) expect(isAvatarCode(randomAvatarCode())).toBe(true);
});
