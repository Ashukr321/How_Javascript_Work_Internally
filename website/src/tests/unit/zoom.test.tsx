import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import ZoomControls from "@/components/ZoomControls";

it("zooms in 10% steps, stops at both limits and resets to 100%", () => {
  render(<ZoomControls />);
  const click = (name: string, times = 1) => {
    for (let i = 0; i < times; i++) fireEvent.click(screen.getByRole("button", { name }));
  };
  const expectZoom = (value: number) => {
    expect(screen.getByRole("status")).toHaveTextContent(`${value}%`);
    expect(document.documentElement.style.getPropertyValue("--zoom")).toBe(`${value}%`);
  };

  click("Zoom in");
  expectZoom(110);
  click("Zoom out", 2);
  expectZoom(90);
  click("Zoom in", 20);
  expectZoom(160);
  click("Zoom out", 20);
  expectZoom(70);
  click("Reset zoom");
  expectZoom(100);
});
