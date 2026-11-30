import { ExtensionContext } from "@foxglove/extension";

import { initParameterTogglePanel } from "./ParameterTogglePanel";

export function activate(extensionContext: ExtensionContext): void {
  extensionContext.registerPanel({
    name: "Parameter Toggle",
    initPanel: initParameterTogglePanel,
  });
}
