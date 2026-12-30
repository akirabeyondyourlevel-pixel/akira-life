(() => {
  "use strict";

  const MODULE = "Piutang";

  function create(core) {
    if (!globalThis.AkiraLedgers?.create) throw new TypeError("Core System piutang tidak tersedia.");
    return globalThis.AkiraLedgers.create(core, "receivable");
  }

  globalThis.AkiraReceivables = Object.freeze({ MODULE, create });
})();
