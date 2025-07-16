import { Footer } from "@excalidraw/excalidraw/index";
import clsx from "clsx";
import React, { useEffect, useRef } from "react";

import { EVENT, KEYS } from "@excalidraw/common";
import { IconButton } from "@excalidraw/excalidraw/components/IconButton";
import { Island } from "@excalidraw/excalidraw/components/Island";
import { Popover } from "@excalidraw/excalidraw/components/Popover";
import Stack from "@excalidraw/excalidraw/components/Stack";
import { t } from "@excalidraw/excalidraw/i18n";

import type {
  AppState,
  ExcalidrawImperativeAPI,
} from "@excalidraw/excalidraw/types";

import { EUCLID_ANGLE_TOOL } from "../euclid/angleTool";
import { EUCLID_CIRCLE_TOOL } from "../euclid/circleTool";
import {
  AngleIcon,
  BisectorIcon,
  EllipseIcon,
  LineIcon,
  MidpointIcon,
  PointIcon,
  RayIcon,
  ReflectIcon,
  SegmentIcon,
} from "../euclid/icons";
import {
  EUCLID_LINE_TOOL,
  EUCLID_RAY_TOOL,
  EUCLID_SEGMENT_TOOL,
} from "../euclid/lineTool";
import { EUCLID_MIDPOINT_TOOL } from "../euclid/midpointTool";
import { EUCLID_PERPENDICULAR_BISECTOR_TOOL } from "../euclid/perpendicularBisectorTool";
import { EUCLID_POINT_TOOL } from "../euclid/pointTool";
import { EUCLID_REFLECT_TOOL } from "../euclid/reflectTool";
import { isExcalidrawPlusSignedUser } from "../app_constants";

import { DebugFooter, isVisualDebuggerEnabled } from "./DebugCanvas";
import { EncryptedIcon } from "./EncryptedIcon";

import "./AppFooter.scss";

type FooterToolMenuItem = {
  tool: string;
  icon: React.ReactNode;
  label: string;
};

const FooterToolMenu = ({
  open,
  icon,
  activeTool,
  items,
  onToggle,
  onClose,
  onSelect,
}: {
  open: boolean;
  icon: React.ReactNode;
  activeTool: string | null | undefined;
  items: FooterToolMenuItem[];
  onToggle: () => void;
  onClose: () => void;
  onSelect: (tool: string) => void;
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !wrapperRef.current) {
      return;
    }
    const ownerDocument = wrapperRef.current.ownerDocument;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === KEYS.ESCAPE) {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    ownerDocument.addEventListener(EVENT.KEYDOWN, onKeyDown, true);
    return () => {
      ownerDocument.removeEventListener(EVENT.KEYDOWN, onKeyDown, true);
    };
  }, [open, onClose]);

  return (
    <div className="AppFooter-ToolMenu" ref={wrapperRef}>
      <button
        type="button"
        className="dropdown-menu-button AppFooter-DropdownMenu-Trigger zen-mode-transition"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={onToggle}
      >
        {icon}
      </button>
      {open && (
        <Popover
          className="AppFooter-ToolMenu-Popover"
          onCloseRequest={(event) => {
            if (!wrapperRef.current?.contains(event.target as Node)) {
              onClose();
            }
          }}
        >
          <div className="dropdown-menu" data-testid="dropdown-menu">
            <Island className="dropdown-menu-container" padding={2}>
              {items.map((item) => (
                <button
                  key={item.tool}
                  type="button"
                  className={clsx(
                    "dropdown-menu-item dropdown-menu-item-base",
                    {
                      "dropdown-menu-item--selected": activeTool === item.tool,
                    },
                  )}
                  onClick={() => onSelect(item.tool)}
                >
                  <div className="dropdown-menu-item__icon">{item.icon}</div>
                  <div className="dropdown-menu-item__text">{item.label}</div>
                </button>
              ))}
            </Island>
          </div>
        </Popover>
      )}
    </div>
  );
};

export const AppFooter = React.memo(
  ({
    onChange,
    excalidrawAPI,
    appState,
  }: {
    onChange: () => void;
    excalidrawAPI: ExcalidrawImperativeAPI | null;
    appState: AppState;
  }) => {
    const [isEuclidPointMenuOpen, setIsEuclidPointMenuOpen] =
      React.useState(false);
    const [isEuclidLineMenuOpen, setIsEuclidLineMenuOpen] =
      React.useState(false);

    const [activeTool, setActiveTool] = React.useState(
      appState.activeTool.customType,
    );

    useEffect(() => {
      setActiveTool(excalidrawAPI?.getAppState().activeTool.customType ?? "");
    }, [excalidrawAPI]);

    const selectCustomTool = (customType: string) => {
      excalidrawAPI?.setActiveTool({
        type: "custom",
        customType,
      });
      setActiveTool(customType);
    };

    return (
      <Footer>
        <div
          style={{
            display: "flex",
            gap: ".5rem",
            alignItems: "center",
          }}
        >
          {excalidrawAPI && (
            <>
              <Island padding={1}>
                <Stack.Row gap={1}>
                  <FooterToolMenu
                    open={isEuclidPointMenuOpen}
                    icon={PointIcon}
                    activeTool={activeTool}
                    onToggle={() => {
                      setIsEuclidPointMenuOpen((prev) => !prev);
                      setIsEuclidLineMenuOpen(false);
                      selectCustomTool(EUCLID_POINT_TOOL);
                    }}
                    onClose={() => setIsEuclidPointMenuOpen(false)}
                    onSelect={(tool) => {
                      selectCustomTool(tool);
                      setIsEuclidPointMenuOpen(false);
                    }}
                    items={[
                      {
                        tool: EUCLID_POINT_TOOL,
                        icon: PointIcon,
                        label: t("euclid.tools.point"),
                      },
                      {
                        tool: EUCLID_MIDPOINT_TOOL,
                        icon: MidpointIcon,
                        label: t("euclid.tools.midpoint"),
                      },
                      {
                        tool: EUCLID_REFLECT_TOOL,
                        icon: ReflectIcon,
                        label: t("euclid.tools.reflect"),
                      },
                    ]}
                  />
                  <FooterToolMenu
                    open={isEuclidLineMenuOpen}
                    icon={LineIcon}
                    activeTool={activeTool}
                    onToggle={() => {
                      setIsEuclidLineMenuOpen((prev) => !prev);
                      setIsEuclidPointMenuOpen(false);
                      selectCustomTool(EUCLID_LINE_TOOL);
                    }}
                    onClose={() => setIsEuclidLineMenuOpen(false)}
                    onSelect={(tool) => {
                      selectCustomTool(tool);
                      setIsEuclidLineMenuOpen(false);
                    }}
                    items={[
                      {
                        tool: EUCLID_LINE_TOOL,
                        icon: LineIcon,
                        label: t("euclid.tools.line"),
                      },
                      {
                        tool: EUCLID_SEGMENT_TOOL,
                        icon: SegmentIcon,
                        label: t("euclid.tools.segment"),
                      },
                      {
                        tool: EUCLID_RAY_TOOL,
                        icon: RayIcon,
                        label: t("euclid.tools.ray"),
                      },
                      {
                        tool: EUCLID_PERPENDICULAR_BISECTOR_TOOL,
                        icon: BisectorIcon,
                        label: t("euclid.tools.bisector"),
                      },
                    ]}
                  />
                  <IconButton
                    key={"euclid_circle"}
                    type="toggle"
                    aria-label={t("euclid.tools.circle")}
                    title={t("euclid.tools.circle")}
                    icon={EllipseIcon}
                    checked={activeTool === EUCLID_CIRCLE_TOOL}
                    onSelect={() => {
                      selectCustomTool(EUCLID_CIRCLE_TOOL);
                    }}
                  />
                  <IconButton
                    key={"euclid_angle"}
                    type="toggle"
                    aria-label={t("euclid.tools.circle")}
                    title={t("euclid.tools.circle")}
                    icon={AngleIcon}
                    checked={activeTool === EUCLID_ANGLE_TOOL}
                    onSelect={() => {
                      selectCustomTool(EUCLID_ANGLE_TOOL);
                    }}
                  />
                </Stack.Row>
              </Island>
            </>
          )}
          {isVisualDebuggerEnabled() && <DebugFooter onChange={onChange} />}
          {!isExcalidrawPlusSignedUser && <EncryptedIcon />}
        </div>
      </Footer>
    );
  },
);
