import {
  pointFrom,
  type GlobalPoint,
  type LocalPoint,
  type Radians,
  type LineSegment,
  pointRotateRads,
  lineSegment,
} from "@excalidraw/math";
import {
  ellipse,
  ellipseSegmentInterceptPoints,
} from "@excalidraw/math/ellipse";

import {
  CURSOR_TYPE,
  getUpdatedTimestamp,
  randomInteger,
} from "@excalidraw/common";

import {
  elementCenterPoint,
  generateRoughOptions,
  ShapeCache,
} from "@excalidraw/element";

import type { ElementUpdate } from "@excalidraw/element";

import type { Mutable } from "@excalidraw/common/utility-types";

import type { GeometricShape } from "@excalidraw/utils/shape";

import type {
  ElementShape,
  RenderableElementsMap,
} from "@excalidraw/excalidraw/scene/types";
import type {
  AppState,
  InteractiveCanvasAppState,
  PointerDownState,
} from "@excalidraw/excalidraw/types";

import type {
  ElementsMap,
  ExcalidrawCustomElement,
  ExcalidrawElement,
  NonDeleted,
} from "@excalidraw/element/types";

import type {
  Drawable,
  RoughCanvas,
  RoughGenerator,
} from "@excalidraw/sloppy";

export type ExcalidrawCustomElementImplementation<
  T extends ExcalidrawCustomElement,
> = {
  /** Get shape of the element to find intersection. */
  getShape: <Point extends GlobalPoint | LocalPoint>(
    element: T,
  ) => GeometricShape<Point>;

  /** Get SVG shape to be rendered. */
  getElementShape: (element: T, generator: RoughGenerator) => ElementShape;

  intersectWithLineSegment: (
    element: ExcalidrawCustomElement,
    elementsMap: ElementsMap,
    segment: LineSegment<GlobalPoint>,
    offset: number,
    onlyFirst: boolean,
  ) => GlobalPoint[];

  /** Perform update of the element. */
  mutateElement: (
    element: Mutable<T>,
    elementsMap: ElementsMap,
    updates: ElementUpdate<Mutable<T>>,
    informMutation: boolean,
    isUpdateOther?: boolean,
  ) => Mutable<ExcalidrawElement>;

  handleMovingEnd: (
    element: T,
    pointerDownState: PointerDownState,
    appState: AppState,
    elementsMap: ElementsMap,
  ) => void;

  renderElementSelection: (
    context: CanvasRenderingContext2D,
    appState: InteractiveCanvasAppState,
    element: NonDeleted<T>,
    elementsMap: RenderableElementsMap,
  ) => void;

  hoverOverElement: (
    element: T,
    hitElement: ExcalidrawElement | null,
    scenePointerX: number,
    scenePointerY: number,
  ) => { pointIndex: number; elementId?: string; cursor?: string };

  getDistanceToElement: (element: T, point: GlobalPoint) => number;

  // SelectShapeActions
  hasStrokeColor: () => boolean;
  hasBackgroundColor: () => boolean;
  hasStrokeWidth: () => boolean;
  hasStrokeStyle: () => boolean;
  hasRoundness: () => boolean;
  hasArrow: () => boolean;
  hasText: () => boolean;

  getActions: () => { name: string; customType: string }[];

  isFullScreenElement: (element: T) => boolean;
  getFullScreenElementShape: (
    element: T,
    generator: RoughCanvas,
    screen: { x: number; y: number; width: number; height: number },
  ) => Drawable[];

  shouldTestInside: (element: T) => boolean;
};

const getDefaultCustomElementImplementation = <
  T extends ExcalidrawCustomElement,
>(): ExcalidrawCustomElementImplementation<T> => ({
  mutateElement: (
    element: Mutable<T>,
    elementsMap: ElementsMap,
    updates: ElementUpdate<Mutable<T>>,
    isUpdateOther = false, // Whether is triggered by other element update.
  ): Mutable<ExcalidrawCustomElement> => {
    let didChange = false;
    for (const key in updates) {
      const value = (updates as any)[key];
      (element as any)[key] = value;
      didChange = true;
    }
    if (!didChange) {
      return element;
    }

    ShapeCache.delete(element);

    element.version++;
    element.versionNonce = randomInteger();
    element.updated = getUpdatedTimestamp();

    return element;
  },

  handleMovingEnd: (
    element: T,
    pointerDownState: PointerDownState,
    appState: AppState,
    elementsMap: ElementsMap,
  ) => {},

  renderElementSelection: (
    context: CanvasRenderingContext2D,
    appState: InteractiveCanvasAppState,
    element: NonDeleted<T>,
    elementsMap: RenderableElementsMap,
  ) => {},

  hoverOverElement: (
    element: T,
    hitElement: ExcalidrawElement | null,
    scenePointerX: number,
    scenePointerY: number,
  ): { pointIndex: number; elementId?: string; cursor?: string } => {
    if (hitElement !== null && element.id === hitElement.id) {
      return {
        pointIndex: 1,
        elementId: element.id,
        cursor: CURSOR_TYPE.POINTER,
      };
    }
    return { pointIndex: -1 };
  },

  getDistanceToElement: (element: T, point: GlobalPoint): number => {
    return Number.POSITIVE_INFINITY;
  },

  getShape: <Point extends GlobalPoint | LocalPoint>(
    element: T,
  ): GeometricShape<Point> => {
    return {
      type: "ellipse",
      data: {
        center: pointFrom(
          element.x + element.width / 2,
          element.y + element.height / 2,
        ),
        angle: 0 as Radians,
        halfWidth: element.width / 2,
        halfHeight: element.height / 2,
      },
    };
  },

  getElementShape: (element: T, generator: RoughGenerator) => {
    return generator.ellipse(
      element.width / 2,
      element.height / 2,
      element.width,
      element.height,
      generateRoughOptions(element),
    );
  },

  intersectWithLineSegment: (
    element: ExcalidrawCustomElement,
    elementsMap: ElementsMap,
    segment: LineSegment<GlobalPoint>,
    offset: number,
    onlyFirst: boolean,
  ): GlobalPoint[] => {
    const center = elementCenterPoint(element, elementsMap);

    const rotatedA = pointRotateRads(
      segment[0],
      center,
      -element.angle as Radians,
    );
    const rotatedB = pointRotateRads(
      segment[1],
      center,
      -element.angle as Radians,
    );

    return ellipseSegmentInterceptPoints(
      ellipse(center, element.width / 2 + offset, element.height / 2 + offset),
      lineSegment(rotatedA, rotatedB),
    ).map((p) => pointRotateRads(p, center, element.angle));
  },

  hasStrokeColor: () => false,
  hasBackgroundColor: () => false,
  hasStrokeWidth: () => false,
  hasStrokeStyle: () => false,
  hasRoundness: () => false,
  hasArrow: () => false,
  hasText: () => false,

  getActions: () => [],

  isFullScreenElement: (element: T) => false,
  getFullScreenElementShape: (
    element: T,
    generator: RoughCanvas,
    screen: { x: number; y: number; width: number; height: number },
  ): Drawable[] => {
    return [];
  },

  shouldTestInside: (element: T) => false,
});

export const createCustomElementImplementation = <
  T extends ExcalidrawCustomElement,
>(
  implementation: Partial<ExcalidrawCustomElementImplementation<T>>,
): ExcalidrawCustomElementImplementation<T> => {
  return {
    ...getDefaultCustomElementImplementation<T>(),
    ...implementation,
  };
};

const registeredCustomElements: Record<
  string,
  ExcalidrawCustomElementImplementation<any>
> = {};

export const registerCustomElement = (
  customType: string,
  implementation: ExcalidrawCustomElementImplementation<any>,
) => {
  registeredCustomElements[customType] = implementation;
};

export const getCustomElement = (
  customType: string,
): ExcalidrawCustomElementImplementation<any> => {
  return (
    registeredCustomElements[customType] ||
    getDefaultCustomElementImplementation()
  );
};

/** Utils */

export const maybeCustomType = (
  element: ExcalidrawElement,
): string | undefined =>
  "customType" in element ? element.customType : undefined;
