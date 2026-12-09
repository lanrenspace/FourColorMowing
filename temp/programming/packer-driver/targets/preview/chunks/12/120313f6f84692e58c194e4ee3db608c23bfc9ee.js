System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, SAVE_VERSION, clone, freshSave, migrateSave, validateSave, SaveRepository, _crd, SAVE_KEY, BACKUP_KEY;

  function _reportPossibleCrUseOfSAVE_VERSION(extras) {
    _reporterNs.report("SAVE_VERSION", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSaveData(extras) {
    _reporterNs.report("SaveData", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfclone(extras) {
    _reporterNs.report("clone", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOffreshSave(extras) {
    _reporterNs.report("freshSave", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmigrateSave(extras) {
    _reporterNs.report("migrateSave", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfvalidateSave(extras) {
    _reporterNs.report("validateSave", "./progression", _context.meta, extras);
  }

  _export("SaveRepository", void 0);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      SAVE_VERSION = _unresolved_2.SAVE_VERSION;
      clone = _unresolved_2.clone;
      freshSave = _unresolved_2.freshSave;
      migrateSave = _unresolved_2.migrateSave;
      validateSave = _unresolved_2.validateSave;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "22515dGOYhALJJuc/UqrF0T", "save", undefined);

      _export("SAVE_KEY", SAVE_KEY = 'four-color-mowing.save.v1');

      _export("BACKUP_KEY", BACKUP_KEY = SAVE_KEY + ".backup");

      /** Unknown/corrupt data must never be silently replaced by a new game. */
      _export("SaveRepository", SaveRepository = class SaveRepository {
        constructor(storage) {
          this.writable = false;
          this.lastValid = null;
          this.backup = null;
          this.storage = storage;
        }

        load() {
          this.writable = false;
          this.lastValid = null;
          this.backup = null;

          try {
            var _this$backup;

            var raw = this.storage.get(SAVE_KEY);

            if (raw === null || raw === '') {
              this.writable = true;
              return {
                data: (_crd && freshSave === void 0 ? (_reportPossibleCrUseOffreshSave({
                  error: Error()
                }), freshSave) : freshSave)(),
                writable: true,
                message: '',
                backupAvailable: false
              };
            }

            var data = this.parse(raw);

            if (data) {
              var migrated = JSON.stringify(data);
              var legacy = JSON.parse(raw).version !== (_crd && SAVE_VERSION === void 0 ? (_reportPossibleCrUseOfSAVE_VERSION({
                error: Error()
              }), SAVE_VERSION) : SAVE_VERSION);

              if (legacy) {
                try {
                  // Backup must succeed before replacing the old primary, even on first launch.
                  this.storage.set(BACKUP_KEY, raw);
                  this.storage.set(SAVE_KEY, migrated);
                } catch (_unused) {
                  return {
                    data: (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
                      error: Error()
                    }), clone) : clone)(data),
                    writable: false,
                    backupAvailable: false,
                    message: '旧档迁移写入失败，原进度保留；当前只读。请释放空间后重启重试。'
                  };
                }
              }

              this.lastValid = legacy ? migrated : raw;
              this.writable = true;
              return {
                data: (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
                  error: Error()
                }), clone) : clone)(data),
                writable: true,
                message: legacy ? '旧存档已升级：原试炼、永久成长和检查点已保留。' : '',
                backupAvailable: false
              };
            }

            this.backup = this.parse(this.storage.get(BACKUP_KEY));

            var parsedVersion = (() => {
              try {
                return JSON.parse(raw).version;
              } catch (_unused2) {
                return null;
              }
            })();

            return {
              data: (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
                error: Error()
              }), clone) : clone)((_this$backup = this.backup) != null ? _this$backup : (_crd && freshSave === void 0 ? (_reportPossibleCrUseOffreshSave({
                error: Error()
              }), freshSave) : freshSave)()),
              writable: false,
              backupAvailable: this.backup !== null,
              message: parsedVersion !== null && parsedVersion !== 1 && parsedVersion !== 2 && parsedVersion !== 3 && parsedVersion !== (_crd && SAVE_VERSION === void 0 ? (_reportPossibleCrUseOfSAVE_VERSION({
                error: Error()
              }), SAVE_VERSION) : SAVE_VERSION) ? '存档版本不兼容，原数据未覆盖。请使用对应版本。' : '存档损坏，原数据未覆盖。可恢复有效备份或只读试玩。'
            };
          } catch (_unused3) {
            return {
              data: (_crd && freshSave === void 0 ? (_reportPossibleCrUseOffreshSave({
                error: Error()
              }), freshSave) : freshSave)(),
              writable: false,
              message: '无法读取本地存储，当前为只读试玩；进度不会保存。',
              backupAvailable: false
            };
          }
        }

        save(data) {
          if (!this.writable) throw new Error('当前存档只读，未覆盖原数据');
          if (!(_crd && validateSave === void 0 ? (_reportPossibleCrUseOfvalidateSave({
            error: Error()
          }), validateSave) : validateSave)(data)) throw new Error('拒绝写入无效存档');
          var next = JSON.stringify(data);
          if (next === this.lastValid) return;
          if (this.lastValid !== null) this.storage.set(BACKUP_KEY, this.lastValid);
          this.storage.set(SAVE_KEY, next);
          this.lastValid = next;
        }

        recoverBackup() {
          if (!this.backup) throw new Error('没有有效备份');
          var raw = JSON.stringify(this.backup);
          this.storage.set(SAVE_KEY, raw);
          this.lastValid = raw;
          this.writable = true;
          return (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
            error: Error()
          }), clone) : clone)(this.backup);
        }

        parse(raw) {
          if (!raw) return null;

          try {
            var data = JSON.parse(raw);
            return (_crd && migrateSave === void 0 ? (_reportPossibleCrUseOfmigrateSave({
              error: Error()
            }), migrateSave) : migrateSave)(data);
          } catch (_unused4) {
            return null;
          }
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=120313f6f84692e58c194e4ee3db608c23bfc9ee.js.map