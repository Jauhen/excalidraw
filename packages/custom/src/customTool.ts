import { updateActiveTool } from "@excalidraw/excalidraw/appState";

import { newCustomElement } from "@excalidraw/element";

import type {
  ElementsMap,
  ExcalidrawElement,
  ExcalidrawNonSelectionElement,
  ExcalidrawCustomElement,
  NonDeleted,
} from "@excalidraw/element/types";

import type { AppState, PointerDownState } from "@excalidraw/excalidraw/types";

/** Tools */
export type ExcalidrawCustomToolImplementation = {
  handlePointerDown: (
    pointerDownState: PointerDownState,
    appState: AppState,
    elementsMap: ElementsMap,
  ) => {
    newElement: NonDeleted<ExcalidrawNonSelectionElement>;
    elements: { index: number; element: ExcalidrawElement }[];
    multiElement: NonDeleted<ExcalidrawCustomElement> | null;
  };

  handlePointerMove: (
    newElement: ExcalidrawElement,
    elementsMap: ElementsMap,
    pointerDownState: PointerDownState,
    event: PointerEvent,
    appState: AppState,
  ) => void;

  handleMultiElementPointerMove: (
    multiElement: ExcalidrawElement,
    elementsMap: ElementsMap,
    pointer: { x: number; y: number },
  ) => void;

  handlePointerUp: (
    newElement: ExcalidrawElement,
    pointerDownState: PointerDownState,
    appState: AppState,
    elements: readonly ExcalidrawElement[],
  ) => Partial<AppState>;

  // SelectShapeActions
  hasStrokeColor: () => boolean;
  hasBackgroundColor: () => boolean;
  hasStrokeWidth: () => boolean;
  hasStrokeStyle: () => boolean;
  hasRoundness: () => boolean;
  hasArrow: () => boolean;
  hasText: () => boolean;
  getActions: () => { name: string; customType: string }[];

  getHint: (element: NonDeleted<ExcalidrawCustomElement>) => string | null;
};

const getDefaultCustomToolImplementation =
  (): ExcalidrawCustomToolImplementation => {
    return {
      handlePointerDown: (
        pointerDownState: PointerDownState,
        appState: AppState,
        elementsMap: ElementsMap,
      ): {
        newElement: NonDeleted<ExcalidrawNonSelectionElement>;
        elements: { index: number; element: ExcalidrawElement }[];
        multiElement: NonDeleted<ExcalidrawCustomElement> | null;
      } => {
        const newElement = newCustomElement({
          type: "custom",
          customType: "custom",
          x: pointerDownState.lastCoords.x,
          y: pointerDownState.lastCoords.y,
        });
        return { newElement, elements: [], multiElement: null };
      },

      handlePointerMove: (
        newElement: ExcalidrawElement,
        elementsMap: ElementsMap,
        pointerDownState: PointerDownState,
        event: PointerEvent,
        appState: AppState,
      ) => {},

      handleMultiElementPointerMove: (
        multiElement: ExcalidrawElement,
        elementsMap: ElementsMap,
        pointer: { x: number; y: number },
      ) => {},

      handlePointerUp: (
        newElement: ExcalidrawElement,
        pointerDownState: PointerDownState,
        appState: AppState,
        elements: readonly ExcalidrawElement[],
      ): Partial<AppState> => {
        if (appState.activeTool.locked) {
          return {
            newElement: null,
          };
        }
        return {
          newElement: null,
          activeTool: updateActiveTool(appState, { type: "selection" }),
        };
      },

      hasStrokeColor: () => false,
      hasBackgroundColor: () => false,
      hasStrokeWidth: () => false,
      hasStrokeStyle: () => false,
      hasRoundness: () => false,
      hasArrow: () => false,
      hasText: () => false,
      getHint: () => null,
      getActions: () => [],
    };
  };

export const createCustomToolImplementation = (
  implementation: Partial<ExcalidrawCustomToolImplementation>,
): ExcalidrawCustomToolImplementation => {
  return {
    ...getDefaultCustomToolImplementation(),
    ...implementation,
  };
};

const registeredCustomTools: Record<
  string,
  ExcalidrawCustomToolImplementation
> = {};

export const registerCustomTool = (
  customType: string,
  implementation: ExcalidrawCustomToolImplementation,
) => {
  registeredCustomTools[customType] = implementation;
};

export const hasCustomTool = (customType: string): boolean => {
  return Boolean(registeredCustomTools[customType]);
};

export const getCustomTool = (
  customType: string,
): ExcalidrawCustomToolImplementation => {
  return (
    registeredCustomTools[customType] || getDefaultCustomToolImplementation()
  );
};
