import React from "react";

import {
  render,
  fireEvent,
  waitFor,
} from "../../packages/excalidraw/tests/test-utils";
import ExcalidrawApp from "../App";

describe("AppFooter tool menus", () => {
  it("opens, switches, selects tools, and dismisses Point and Line popovers", async () => {
    const { container } = await render(<ExcalidrawApp />);

    await waitFor(() => {
      expect(
        container.querySelectorAll(".AppFooter-DropdownMenu-Trigger").length,
      ).toBe(2);
    });

    const [pointTrigger, lineTrigger] = Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        ".AppFooter-DropdownMenu-Trigger",
      ),
    );
    const canvas = container.querySelector<HTMLCanvasElement>("canvas")!;

    // Click Point trigger -> opens popover with 3 items
    fireEvent.click(pointTrigger);
    await waitFor(() => {
      const popover = container.querySelector(".AppFooter-ToolMenu-Popover");
      expect(popover).not.toBeNull();
      expect(popover!.querySelectorAll(".dropdown-menu-item").length).toBe(3);
    });

    // Click Point trigger again (pointerDown + click) -> toggles closed
    fireEvent.pointerDown(pointTrigger);
    fireEvent.click(pointTrigger);
    await waitFor(() => {
      expect(container.querySelector(".AppFooter-ToolMenu-Popover")).toBeNull();
    });

    // Open Point menu, then click Line trigger -> switches to Line menu (4 items)
    fireEvent.click(pointTrigger);
    await waitFor(() => {
      expect(
        container.querySelectorAll(
          ".AppFooter-ToolMenu-Popover .dropdown-menu-item",
        ).length,
      ).toBe(3);
    });

    fireEvent.pointerDown(lineTrigger);
    fireEvent.click(lineTrigger);
    await waitFor(() => {
      expect(
        container.querySelectorAll(
          ".AppFooter-ToolMenu-Popover .dropdown-menu-item",
        ).length,
      ).toBe(4);
    });

    // Click a Line menu item -> closes popover
    const items = container.querySelectorAll<HTMLButtonElement>(
      ".AppFooter-ToolMenu-Popover .dropdown-menu-item",
    );
    fireEvent.click(items[1]);
    await waitFor(() => {
      expect(container.querySelector(".AppFooter-ToolMenu-Popover")).toBeNull();
    });

    // Reopen and close on outside click (canvas)
    fireEvent.click(lineTrigger);
    await waitFor(() => {
      expect(
        container.querySelector(".AppFooter-ToolMenu-Popover"),
      ).not.toBeNull();
    });
    fireEvent.pointerDown(canvas);
    await waitFor(() => {
      expect(container.querySelector(".AppFooter-ToolMenu-Popover")).toBeNull();
    });

    // Reopen and close on Escape
    fireEvent.click(pointTrigger);
    await waitFor(() => {
      expect(
        container.querySelector(".AppFooter-ToolMenu-Popover"),
      ).not.toBeNull();
    });
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(container.querySelector(".AppFooter-ToolMenu-Popover")).toBeNull();
    });
  });
});
