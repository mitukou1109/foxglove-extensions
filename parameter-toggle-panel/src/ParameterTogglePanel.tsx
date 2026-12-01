import { PanelExtensionContext } from "@foxglove/extension";
import { ReactElement, useEffect, useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";

type PanelConfig = {
  parameterName: string;
  trueLabel: string;
  falseLabel: string;
};

function readConfig(initialState: unknown): PanelConfig {
  const saved = initialState as Partial<PanelConfig> | undefined;

  return {
    parameterName: typeof saved?.parameterName === "string" ? saved.parameterName : "",
    trueLabel: typeof saved?.trueLabel === "string" ? saved.trueLabel : "True",
    falseLabel: typeof saved?.falseLabel === "string" ? saved.falseLabel : "False",
  };
}

function ParameterTogglePanel({ context }: { context: PanelExtensionContext }): ReactElement {
  const [config, setConfig] = useState(() => readConfig(context.initialState));
  const [frame, setFrame] = useState<{
    parameters: ReadonlyMap<string, unknown> | undefined;
    done: () => void;
  }>();

  useLayoutEffect(() => {
    context.onRender = ({ parameters }, done) => {
      setFrame({ parameters, done });
    };
    context.watch("parameters");

    return () => {
      delete context.onRender;
    };
  }, [context]);

  useEffect(() => {
    frame?.done();
  }, [frame]);

  useEffect(() => {
    context.saveState(config);
    context.updatePanelSettingsEditor({
      nodes: {
        general: {
          label: "General",
          fields: {
            parameterName: {
              label: "Parameter name",
              input: "string",
              value: config.parameterName,
            },
            trueLabel: { label: "True label", input: "string", value: config.trueLabel },
            falseLabel: { label: "False label", input: "string", value: config.falseLabel },
          },
        },
      },
      actionHandler: (action) => {
        if (action.action !== "update") {
          return;
        }

        const { path, value } = action.payload;
        const [node, field] = path;
        if (
          path.length === 2 &&
          node === "general" &&
          (field === "parameterName" || field === "trueLabel" || field === "falseLabel") &&
          (typeof value === "string" || value == undefined)
        ) {
          setConfig((current) => ({ ...current, [field]: value ?? "" }));
        }
      },
    });
  }, [config, context]);

  const parameterName = config.parameterName.trim();
  const value = parameterName ? frame?.parameters?.get(parameterName) : undefined;
  const checked = value === true;
  const label =
    typeof value === "boolean"
      ? checked
        ? config.trueLabel
        : config.falseLabel
      : "N/A";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        boxSizing: "border-box",
        gap: 8,
        padding: 12,
        overflow: "hidden",
      }}
    >
      <button
        type="button"
        role="switch"
        aria-label={parameterName || "ROS parameter"}
        aria-checked={checked}
        disabled={typeof value !== "boolean"}
        onClick={() => {
          if (typeof value === "boolean") {
            context.setParameter(parameterName, !value);
          }
        }}
        style={{
          display: "flex",
          justifyContent: checked ? "flex-end" : "flex-start",
          alignItems: "center",
          flex: "0 0 auto",
          width: 64,
          height: 36,
          padding: 4,
          border: 0,
          borderRadius: 18,
          backgroundColor: checked ? "#6850db" : "#727278",
          opacity: typeof value === "boolean" ? 1 : 0.5,
        }}
      >
        <span style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "white" }} />
      </button>
      <span
        style={{
          fontFamily: '"IBM Plex Mono", monospace',
          fontSize: 36,
          fontWeight: 600,
          fontFeatureSettings: '"tnum", "calt" 0',
          letterSpacing: "-0.025em",
          lineHeight: 1.167,
          minWidth: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "pre",
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function initParameterTogglePanel(context: PanelExtensionContext): () => void {
  const root = createRoot(context.panelElement);
  root.render(<ParameterTogglePanel context={context} />);

  return () => {
    root.unmount();
  };
}
