import {
  createCustomToolImplementation,
  type ExcalidrawCustomToolImplementation,
} from "@excalidraw/custom";

export const EUCLID_PERPENDICULAR_TOOL = "euclid-perpendicular-tool";

export const euclidPerpendicularToolImplementation: ExcalidrawCustomToolImplementation =
  createCustomToolImplementation({});
