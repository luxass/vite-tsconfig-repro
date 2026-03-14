import * as sharedUi from "@repro/shared-ui";
import * as sharedUiComponents from "@repro/shared-ui/components";
import * as sourceSharedUi from "../../shared-ui/src/index";
import * as sourceSharedUiComponents from "../../shared-ui/src/components/index";

document.querySelector("#app")!.textContent = JSON.stringify(
  {
    expected: {
      sharedUi: sourceSharedUi.from,
      sharedUiComponents: sourceSharedUiComponents.from
    },
    actual: {
      sharedUi: sharedUi.from,
      sharedUiComponents: sharedUiComponents.from
    }
  },
  null,
  2
);
