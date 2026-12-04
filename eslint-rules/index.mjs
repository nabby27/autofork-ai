import noGenericFolders from "./noGenericFolders.mjs";
import noModuleMocks from "./noModuleMocks.mjs";

const autofork = {
  meta: { name: "autofork" },
  rules: {
    "no-generic-folders": noGenericFolders,
    "no-module-mocks": noModuleMocks,
  },
};

export default autofork;
