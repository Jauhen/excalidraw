import {
  getCustomElement,
  getCustomTool,
  hasCustomTool,
} from "@excalidraw/custom";

import type { ElementOrToolType } from "./types";

const checkCustomPredicate = (
  type: ElementOrToolType,
  customType: string | null | undefined,
  isTool: boolean,
  predicate: (impl: {
    hasBackgroundColor: () => boolean;
    hasStrokeColor: () => boolean;
    hasStrokeWidth: () => boolean;
    hasStrokeStyle: () => boolean;
    hasRoundness: () => boolean;
    hasArrow: () => boolean;
  }) => boolean,
) =>
  type === "custom" &&
  !!customType &&
  (isTool
    ? hasCustomTool(customType) && predicate(getCustomTool(customType))
    : predicate(getCustomElement(customType)));

export const hasBackground = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) =>
  type === "rectangle" ||
  type === "stickynote" ||
  type === "iframe" ||
  type === "embeddable" ||
  type === "ellipse" ||
  type === "diamond" ||
  type === "line" ||
  type === "freedraw" ||
  type === "autoshape" ||
  // tool-only type; makes the `G` background shortcut work for bucket fill
  type === "bucketfill" ||
  checkCustomPredicate(type, customType, isTool, (impl) =>
    impl.hasBackgroundColor(),
  );

export const hasFillStyle = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) => hasBackground(type, customType, isTool) && type !== "stickynote";

export const hasStrokeColor = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) => {
  return (
    type === "rectangle" ||
    type === "stickynote" ||
    type === "ellipse" ||
    type === "diamond" ||
    type === "freedraw" ||
    type === "arrow" ||
    type === "line" ||
    type === "text" ||
    type === "embeddable" ||
    type === "autoshape" ||
    checkCustomPredicate(type, customType, isTool, (impl) =>
      impl.hasStrokeColor(),
    )
  );
};

export const hasStrokeWidth = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) =>
  type === "rectangle" ||
  type === "iframe" ||
  type === "embeddable" ||
  type === "ellipse" ||
  type === "diamond" ||
  type === "freedraw" ||
  type === "arrow" ||
  type === "line" ||
  type === "autoshape" ||
  checkCustomPredicate(type, customType, isTool, (impl) =>
    impl.hasStrokeWidth(),
  );

export const hasStrokeStyle = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) =>
  type === "rectangle" ||
  type === "iframe" ||
  type === "embeddable" ||
  type === "ellipse" ||
  type === "diamond" ||
  type === "arrow" ||
  type === "line" ||
  type === "autoshape" ||
  checkCustomPredicate(type, customType, isTool, (impl) =>
    impl.hasStrokeStyle(),
  );

export const hasRoughness = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) => hasStrokeStyle(type, customType, isTool) || type === "stickynote";

export const hasFreedrawMode = (type: ElementOrToolType) => type === "freedraw";

export const canChangeRoundness = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) =>
  type === "rectangle" ||
  type === "iframe" ||
  type === "embeddable" ||
  type === "line" ||
  type === "diamond" ||
  type === "stickynote" ||
  type === "image" ||
  checkCustomPredicate(type, customType, isTool, (impl) => impl.hasRoundness());

export const toolIsArrow = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) =>
  type === "arrow" ||
  checkCustomPredicate(type, customType, isTool, (impl) => impl.hasArrow());

export const canHaveArrowheads = (
  type: ElementOrToolType,
  customType?: string | null,
  isTool: boolean = true,
) =>
  type === "arrow" ||
  checkCustomPredicate(type, customType, isTool, (impl) => impl.hasArrow());
