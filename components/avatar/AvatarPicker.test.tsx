import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { AvatarPicker } from "./AvatarPicker";
test("choosing a face changes only the face", async () => {
  const onChange = vi.fn();
  render(<AvatarPicker value="2-0-5" onChange={onChange} />);
  await userEvent.click(screen.getByRole("radio", { name: "Face: wink" }));
  expect(onChange).toHaveBeenCalledWith("2-3-5");
});
test("current parts are checked", () => {
  render(<AvatarPicker value="2-0-5" onChange={() => {}} />);
  expect(screen.getByRole("radio", { name: "Hat: bow" })).toHaveAttribute("aria-checked", "true");
});
test("Random uses the injected source", async () => {
  const onChange = vi.fn();
  render(<AvatarPicker value="2-0-5" onChange={onChange} random={() => 0} />);
  await userEvent.click(screen.getByRole("button", { name: "Random" }));
  expect(onChange).toHaveBeenCalledWith("0-0-0");
});
test("arrow keys move and select within a group", async () => {
  const onChange = vi.fn();
  render(<AvatarPicker value="2-0-5" onChange={onChange} />);
  screen.getByRole("radio", { name: "Face: happy" }).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenCalledWith("2-1-5");
  expect(screen.getByRole("radio", { name: "Face: happy" })).toHaveAttribute("tabindex", "0");
  expect(screen.getByRole("radio", { name: "Face: shades" })).toHaveAttribute("tabindex", "-1");
});
