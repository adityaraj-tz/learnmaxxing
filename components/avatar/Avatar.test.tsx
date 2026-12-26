import { render, screen } from "@testing-library/react";
import { Avatar } from "./Avatar";
import { AVATAR_COLOURS } from "@/lib/avatar/code";
test("is an image named after the player, sized as asked", () => {
  render(<Avatar code="3-5-1" label="Riya" size={48} />);
  const img = screen.getByRole("img", { name: "Riya" });
  expect(img).toHaveAttribute("width", "48");
  expect(img.querySelector('[data-part="body"]')).toHaveAttribute("fill", AVATAR_COLOURS[3]);
});
test("hat 0 draws no hat; hat 1 draws one", () => {
  const { container, rerender } = render(<Avatar code="0-0-0" label="A" />);
  expect(container.querySelector('[data-part="hat"]')).toBeNull();
  rerender(<Avatar code="0-0-1" label="A" />);
  expect(container.querySelector('[data-part="hat"]')).not.toBeNull();
});
test("invalid code renders the fallback instead of crashing", () => {
  render(<Avatar code="zzz" label="Sam" />);
  expect(screen.getByRole("img", { name: "Sam" }).querySelector('[data-part="body"]')).toHaveAttribute("fill", AVATAR_COLOURS[7]);
});
test("all 512 combinations render at 24 px with the right body colour", () => {
  for (let c = 0; c < 8; c++) for (let f = 0; f < 8; f++) for (let h = 0; h < 8; h++) {
    const { unmount, container } = render(<Avatar code={`${c}-${f}-${h}`} label="x" size={24} />);
    const img = container.querySelector('svg[role="img"]')!; // getByRole is too slow x512 in jsdom
    expect(img).toHaveAttribute("width", "24");
    expect(img.querySelector('[data-part="body"]')).toHaveAttribute("fill", AVATAR_COLOURS[c]);
    expect(img.querySelector('[data-part="face"]')).not.toBeNull();
    unmount();
  }
});
test("empty label is hidden from assistive tech", () => {
  const { container } = render(<Avatar code="1-1-1" label="" />);
  const svg = container.querySelector("svg")!;
  expect(svg).toHaveAttribute("aria-hidden", "true");
  expect(svg).not.toHaveAttribute("role");
  expect(svg).not.toHaveAttribute("aria-label");
});
