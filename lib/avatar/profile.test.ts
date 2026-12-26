import { vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isAvatarCode } from "./code";
import { readProfile, saveProfile } from "./profile";
test("keeps a valid avatar and nickname", () => {
  expect(readProfile({ user_metadata: { avatar: "1-2-3", last_nickname: " Riya " } })).toEqual({ avatar: "1-2-3", nickname: "Riya" });
});
test.each(["zzz", "7-7-9", 42, undefined])("readProfile falls back on invalid avatar %p", (bad) => {
  expect(readProfile({ user_metadata: { avatar: bad } }, () => 0).avatar).toBe("0-0-0");
});
test("nickname falls back to email local part, max 20", () => {
  expect(readProfile({ user_metadata: {}, email: "averyveryverylongname123@x.com" }).nickname).toBe("averyveryverylongnam");
  expect(readProfile(null, () => 0)).toEqual({ avatar: "0-0-0", nickname: "" });
});
test("saveProfile validates before calling updateUser", async () => {
  const updateUser = vi.fn().mockResolvedValue({ error: null });
  const sb = { auth: { updateUser } } as unknown as SupabaseClient;
  expect(await saveProfile(sb, { avatar: "9-9-9", nickname: "Riya" })).toEqual({ error: "Pick a valid character." });
  expect(await saveProfile(sb, { avatar: "1-2-3", nickname: "   " })).toEqual({ error: "Nickname must be 1–20 characters." });
  expect(updateUser).not.toHaveBeenCalled();
  expect(await saveProfile(sb, { avatar: "1-2-3", nickname: " Riya " })).toEqual({ error: null });
  expect(updateUser).toHaveBeenCalledWith({ data: { avatar: "1-2-3", last_nickname: "Riya" } });
});
test("fallback avatar is stable per user id and valid", () => {
  const u = { id: "0b1f6c1e-2d3a-4c5b-8e9f-123456789abc", user_metadata: {} };
  const a = readProfile(u).avatar;
  expect(isAvatarCode(a)).toBe(true);
  expect(readProfile(u).avatar).toBe(a);
});
test("nickname cut at 20 never ends in a space", () => {
  expect(readProfile({ user_metadata: { last_nickname: "a".repeat(19) + " bcd" } }).nickname).toBe("a".repeat(19));
});
