import type { Action } from "@excalidraw/excalidraw/actions/types";
import type { ActiveTool } from "@excalidraw/excalidraw/types";

import type { ExcalidrawElement } from "@excalidraw/element/types";

import { getCustomElement } from "./customElement";
import { getCustomTool, hasCustomTool } from "./customTool";

export interface CustomAction extends Action {
  customType: string;
}

const registeredCustomActions: Record<string, CustomAction> = {};

export const registerCustomAction = (
  customType: string,
  action: CustomAction,
) => {
  registeredCustomActions[customType] = action;
};

export const getCustomAction = (customType: string): CustomAction => {
  return registeredCustomActions[customType];
};

export const hasCustomActions = (
  targetElements: ExcalidrawElement[],
  activeTool: ActiveTool,
): boolean => {
  return (
    (activeTool.type === "custom" &&
      hasCustomTool(activeTool.customType) &&
      getCustomTool(activeTool.customType).getActions().length > 0) ||
    targetElements.some((element) => {
      if (element.type === "custom") {
        return getCustomElement(element.customType).getActions().length > 0;
      }
      return false;
    })
  );
};

export const getCustomActions = (
  targetElements: ExcalidrawElement[],
  activeTool: ActiveTool,
): CustomAction[] => {
  const actions = [
    ...(activeTool.type === "custom" && hasCustomTool(activeTool.customType)
      ? getCustomTool(activeTool.customType).getActions()
      : []),
    ...targetElements.flatMap((element: ExcalidrawElement) => {
      if (element.type === "custom") {
        return getCustomElement(element.customType).getActions();
      }
      return [];
    }),
  ].map((index: { name: string; customType: string }) => index.customType);

  return [...new Set(actions)].map((customType: string) =>
    getCustomAction(customType),
  );
};
