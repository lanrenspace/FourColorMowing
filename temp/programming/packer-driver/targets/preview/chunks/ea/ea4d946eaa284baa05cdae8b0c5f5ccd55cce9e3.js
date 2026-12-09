System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, _crd, PREFERENCES_KEY, defaultPreferences;

  function loadPreferences(port) {
    var value = defaultPreferences();

    try {
      var text = port.get(PREFERENCES_KEY);
      if (!text) return value;
      var data = JSON.parse(text);

      for (var key of ['music', 'effects']) if (typeof data[key] === 'number' && Number.isFinite(data[key])) value[key] = Math.max(0, Math.min(1, data[key]));

      if (['auto', 'always', 'off'].includes(data.range)) value.range = data.range;
      if (typeof data.lowEffects === 'boolean') value.lowEffects = data.lowEffects;
      if (typeof data.tutorialSeen === 'boolean') value.tutorialSeen = data.tutorialSeen;
    } catch (_unused) {
      /* Settings corruption never overwrites game progress. */
    }

    return value;
  }

  function savePreferences(port, value) {
    try {
      port.set(PREFERENCES_KEY, JSON.stringify(value));
      return true;
    } catch (_unused2) {
      return false;
    }
  }

  function _reportPossibleCrUseOfStoragePort(extras) {
    _reporterNs.report("StoragePort", "./save", _context.meta, extras);
  }

  _export({
    loadPreferences: loadPreferences,
    savePreferences: savePreferences
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "a7d5cA6U3xM8Y3WaFaxz5Y2", "preferences", undefined);

      _export("PREFERENCES_KEY", PREFERENCES_KEY = 'four-color-mowing.preferences.v1');

      _export("defaultPreferences", defaultPreferences = () => ({
        music: 1,
        effects: 1,
        range: 'auto',
        lowEffects: false,
        tutorialSeen: false
      }));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=ea4d946eaa284baa05cdae8b0c5f5ccd55cce9e3.js.map