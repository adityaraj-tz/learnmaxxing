export const GAME_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function normalizeGameCode(input: string): string {
  return input.toUpperCase().replace(/[\s-]/g, "");
}

export function isValidGameCode(code: string): boolean {
  return new RegExp(`^[${GAME_CODE_ALPHABET}]{6}$`).test(code);
}
