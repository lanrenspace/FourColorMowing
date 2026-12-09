System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, Camera, Color, Layers, Material, MeshRenderer, Node, Vec3, gfx, utils, VIEW_CENTER, isBlack, WorldView3D, _crd, RGB, COS, SIN;

  function _reportPossibleCrUseOfGame(extras) {
    _reporterNs.report("Game", "../core/simulation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfVIEW_CENTER(extras) {
    _reporterNs.report("VIEW_CENTER", "../core/simulation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisBlack(extras) {
    _reporterNs.report("isBlack", "../core/color", _context.meta, extras);
  }

  _export("WorldView3D", void 0);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      Camera = _cc.Camera;
      Color = _cc.Color;
      Layers = _cc.Layers;
      Material = _cc.Material;
      MeshRenderer = _cc.MeshRenderer;
      Node = _cc.Node;
      Vec3 = _cc.Vec3;
      gfx = _cc.gfx;
      utils = _cc.utils;
    }, function (_unresolved_2) {
      VIEW_CENTER = _unresolved_2.VIEW_CENTER;
    }, function (_unresolved_3) {
      isBlack = _unresolved_3.isBlack;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "88c22a7aadGL5ulNH7InN70", "WorldView3D", undefined);

      __checkObsolete__(['Camera', 'Color', 'Layers', 'Material', 'Mesh', 'MeshRenderer', 'Node', 'Vec3', 'gfx', 'utils']);

      RGB = {
        r: [0.94, 0.25, 0.32],
        g: [0.23, 0.78, 0.52],
        b: [0.26, 0.48, 0.93],
        k: [0.12, 0.15, 0.22],
        ivory: [0.89, 0.88, 0.78]
      };
      COS = Math.cos(Math.PI * 25 / 180);
      SIN = Math.sin(Math.PI * 25 / 180);
      /** Pooled meshes and a repeating floor rendered relative to the player's world position. */

      _export("WorldView3D", WorldView3D = class WorldView3D {
        constructor(parent) {
          this.camera = void 0;
          this.world = void 0;
          this.material = void 0;
          this.meshes = new Map();
          this.actors = [];
          this.hero = void 0;
          this.stage = void 0;
          this.arenaFloor = void 0;
          this.heroParts = [];
          this.muzzle = void 0;
          this.world = new Node('PrismWorld3D');
          parent.addChild(this.world);
          var cameraNode = new Node('WorldCamera');
          parent.addChild(cameraNode);
          cameraNode.setPosition(640, 360 - 1000 * SIN, 1000 * COS);
          cameraNode.lookAt(new Vec3(640, 360, 0), new Vec3(0, 1, 0));
          this.camera = cameraNode.addComponent(Camera);
          this.camera.projection = Camera.ProjectionType.ORTHO;
          this.camera.orthoHeight = 360;
          this.camera.near = 1;
          this.camera.far = 2200;
          this.camera.priority = 0;
          this.camera.visibility = Layers.Enum.DEFAULT;
          this.camera.clearFlags = Camera.ClearFlag.SOLID_COLOR;
          this.camera.clearColor = new Color(13, 20, 32, 255);
          this.material = new Material();
          this.material.initialize({
            effectName: 'builtin-unlit',
            defines: {
              USE_VERTEX_COLOR: true
            }
          });
          this.stage = new Node('Arena');
          this.world.addChild(this.stage);
          this.makeArena();
          this.hero = new Node('IvoryPrism');
          this.world.addChild(this.hero);
          this.heroParts.push(this.part(this.hero, 'hero-body', this.crystal('hero-body', 4, 18, 24, RGB.ivory), 0, 0, 8));
          ['r', 'g', 'b'].forEach((key, i) => {
            var a = Math.PI / 2 + i * Math.PI * 2 / 3;
            this.heroParts.push(this.part(this.hero, 'wing-' + key, this.crystal(key + 'wing', 3, 12, 20, RGB[key]), Math.cos(a) * 23, Math.sin(a) * 23, 8));
          });
          this.muzzle = this.part(this.hero, 'muzzle-flare', this.crystal('muzzle-flare', 5, 8, 8, [1, 0.88, 0.55]), 0, 32, 17);
          this.muzzle.active = false;
          this.part(this.hero, 'dark-core', this.crystal('dark-core', 3, 7, 8, RGB.k), 0, 0, 32);

          for (var i = 0; i < 24; i++) {
            var actor = new Node('Enemy-' + i);
            this.world.addChild(actor);
            actor.addComponent(MeshRenderer).setMaterial(this.material, 0);
            actor.active = false;
            this.actors.push(actor);
          }
        }

        part(parent, name, mesh, x, y, z) {
          if (x === void 0) {
            x = 0;
          }

          if (y === void 0) {
            y = 0;
          }

          if (z === void 0) {
            z = 0;
          }

          var n = new Node(name);
          n.layer = Layers.Enum.DEFAULT;
          parent.addChild(n);
          n.setPosition(x, y, z);
          var r = n.addComponent(MeshRenderer);
          r.mesh = mesh;
          r.setMaterial(this.material, 0);
          return n;
        }

        crystal(key, sides, radius, height, tint) {
          var cached = this.meshes.get(key);
          if (cached) return cached;
          var positions = [],
              colors = [],
              indices = [];

          var add = (x, y, z, k) => {
            positions.push(x, y, z);
            colors.push(tint[0] * k, tint[1] * k, tint[2] * k, 1);
          };

          for (var i = 0; i < sides; i++) {
            var a = i * Math.PI * 2 / sides + Math.PI / 2,
                b = (i + 1) * Math.PI * 2 / sides + Math.PI / 2;
            var n = positions.length / 3,
                k = 0.64 + 0.3 * (Math.sin(a + 0.6) * 0.5 + 0.5);
            add(Math.cos(a) * radius, Math.sin(a) * radius, 3, k);
            add(Math.cos(b) * radius, Math.sin(b) * radius, 3, k);
            add(0, 0, height, Math.min(1, k + 0.14));
            indices.push(n, n + 1, n + 2);
            var m = positions.length / 3;
            add(Math.cos(a) * radius, Math.sin(a) * radius, 0, 0.45);
            add(Math.cos(b) * radius, Math.sin(b) * radius, 0, 0.45);
            add(Math.cos(b) * radius, Math.sin(b) * radius, 3, k);
            add(Math.cos(a) * radius, Math.sin(a) * radius, 3, k);
            indices.push(m, m + 1, m + 2, m, m + 2, m + 3);
          }

          var mesh = utils.createMesh({
            positions,
            colors,
            indices,
            primitiveMode: gfx.PrimitiveMode.TRIANGLE_LIST
          });
          this.meshes.set(key, mesh);
          return mesh;
        }

        makeArena() {
          var positions = [],
              colors = [],
              indices = [];

          var quad = (x, y, w, h, z, t) => {
            var n = positions.length / 3;
            positions.push(x, 360 + (y - 360) / COS, z, x + w, 360 + (y - 360) / COS, z, x + w, 360 + (y + h - 360) / COS, z, x, 360 + (y + h - 360) / COS, z);

            for (var i = 0; i < 4; i++) colors.push(...t, 1);

            indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
          };

          quad(-600, -380, 2480, 1480, -7, [0.07, 0.1, 0.15]);

          for (var row = 0; row < 34; row++) for (var column = 0; column < 57; column++) {
            var x = -600 + column * 44,
                y = -380 + row * 44;
            var tone = (row + column) % 3;
            quad(x + 1, y + 1, 42, 42, -3, [0.105 + tone * 0.004, 0.147 + tone * 0.004, 0.205 + tone * 0.005]);
            if (row % 6 === 0 && column % 6 === 0) quad(x + 17, y + 17, 10, 10, -2, [0.23, 0.30, 0.38]);
          }

          var mesh = utils.createMesh({
            positions,
            colors,
            indices
          });
          this.meshes.set('arena-corridor', mesh);
          this.arenaFloor = this.part(this.stage, 'StoneFloor', mesh);
          var gardenColors = colors.map((value, i) => i % 4 === 3 ? value : value * [0.82, 1.16, 1.04][i % 4]);
          this.meshes.set('arena-garden', utils.createMesh({
            positions,
            colors: gardenColors,
            indices
          }));
        }

        resize(height) {
          this.camera.orthoHeight = height;
        }

        render(game, time, lowEffects) {
          if (lowEffects === void 0) {
            lowEffects = false;
          }

          var battle = game.phase === 'battle' || game.phase === 'paused' || game.phase === 'shop';
          this.stage.active = battle;
          var offsetX = (_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
            error: Error()
          }), VIEW_CENTER) : VIEW_CENTER).x - game.player.x,
              offsetY = (_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
            error: Error()
          }), VIEW_CENTER) : VIEW_CENTER).y - game.player.y;

          if (battle) {
            var period = 6 * 44;
            this.stage.setPosition(offsetX - Math.round(offsetX / period) * period, (offsetY - Math.round(offsetY / period) * period) / COS, 0);
          }

          this.arenaFloor.getComponent(MeshRenderer).mesh = this.meshes.get("arena-" + game.run.chapter);
          this.hero.active = battle;

          if (battle) {
            var recoil = lowEffects ? 0 : game.player.recoil / 0.12,
                hit = lowEffects ? 0 : game.player.hitTime / 0.22;
            var kick = Math.sin(recoil * Math.PI) * 5;
            this.hero.setPosition((_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
              error: Error()
            }), VIEW_CENTER) : VIEW_CENTER).x - Math.cos(game.player.facing) * kick, 360 + ((_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
              error: Error()
            }), VIEW_CENTER) : VIEW_CENTER).y - 360) / COS - Math.sin(game.player.facing) * kick / COS, 5 + hit * 5 + Math.sin(time * 8) * 0.8);
            this.hero.setScale(1 + hit * 0.2 + recoil * 0.08, (1 - hit * 0.12) / COS, 1 + recoil * 0.25);
            this.hero.setRotationFromEuler(hit * 14, 0, game.player.facing * 180 / Math.PI - 90);
            var firing = lowEffects ? 0 : Math.max(0, Math.sin((1 - recoil) * Math.PI));
            this.muzzle.active = firing > 0.08;
            if (this.muzzle.active) this.muzzle.setScale(0.65 + firing * 0.8, 0.65 + firing * 0.8, 0.7 + firing * 0.9);
          } else {
            this.hero.setPosition(241, 360 + (403 - 360) / COS, 5);
            this.hero.setScale(2.05, 2.05 / COS, 2.05);
            this.hero.setRotationFromEuler(0, 0, Math.sin(time * .4) * 8);
            this.muzzle.active = false;
          }

          this.heroParts[0].getComponent(MeshRenderer).mesh = game.player.hitTime > 0 && !lowEffects ? this.crystal('hero-flash', 4, 18, 24, [1, 1, 1]) : this.crystal((_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
            error: Error()
          }), isBlack) : isBlack)(game.ratio) ? 'hero-black' : 'hero-body', 4, 18, 24, (_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
            error: Error()
          }), isBlack) : isBlack)(game.ratio) ? RGB.k : RGB.ivory);
          this.heroParts.slice(1).forEach((n, i) => {
            var a = Math.PI / 2 + i * Math.PI * 2 / 3,
                flutter = Math.sin(time * 7 + i * Math.PI * 2 / 3) * 1.8;
            var spread = game.player.recoil > 0 && !lowEffects ? Math.max(0, Math.sin((1 - game.player.recoil / 0.12) * Math.PI)) * 3 : 0;
            n.setPosition(Math.cos(a) * (23 + flutter + spread), Math.sin(a) * (23 + flutter + spread), 8 + Math.sin(time * 4 + i * 2.1) * (lowEffects ? 0.5 : 1.5) + spread * 0.5);
            n.setRotationFromEuler(0, 0, Math.sin(time * 5 + i * 2.1) * (lowEffects ? 2 : 6) + spread * 0.8);
          });

          while (this.actors.length < game.enemies.length) {
            var n = new Node('Enemy');
            this.world.addChild(n);
            n.addComponent(MeshRenderer).setMaterial(this.material, 0);
            this.actors.push(n);
          }

          for (var i = 0; i < this.actors.length; i++) {
            var node = this.actors[i],
                e = game.enemies[i];
            node.active = battle && !!e;
            if (!e) continue;
            var type = e.kind;
            var flashing = e.hitTime > 0 && !lowEffects;

            var _hit = lowEffects ? 0 : e.hitTime / 0.18,
                _recoil = lowEffects ? 0 : e.recoil / 0.16;

            var sides = e.kind === 'boss' ? game.run.chapter === 'garden' ? 8 : 6 : e.kind === 'fan' ? 5 : e.kind === 'charger' ? 3 : 4;
            node.getComponent(MeshRenderer).mesh = this.crystal(type + "-" + sides + "-" + (flashing ? 'flash' : e.color), sides, e.kind === 'boss' ? 34 : e.kind === 'charger' ? 20 : 18, e.kind === 'boss' ? 46 : e.kind === 'charger' ? 16 : 28, flashing ? [1, 1, 1] : RGB[e.color]);
            var pulse = e.warning > 0 && !lowEffects ? Math.sin(game.totalSeconds * 12) * 0.05 : 0;
            var scale = (e.elite ? 1.35 : 1) * (1 + _hit * 0.24 + _recoil * 0.14 + pulse);
            node.setPosition(e.x + offsetX + Math.sin(_hit * Math.PI * 3) * _hit * 5, 360 + (e.y + offsetY - 360) / COS, _hit * 8 + _recoil * 4);
            node.setScale(scale, scale / COS * (1 - _hit * 0.18), e.chargeTime > 0 ? 1.35 : 1);
            node.setRotationFromEuler(_hit * 18 + (lowEffects ? 0 : Math.sin(time * 10 + i) * pulse * 30), 0, e.kind === 'charger' ? Math.atan2(e.chargeY, e.chargeX) * 180 / Math.PI - 90 : Math.atan2(game.player.y - e.y, game.player.x - e.x) * 180 / Math.PI - 90);
          }
        }

        destroy() {
          for (var mesh of this.meshes.values()) mesh.destroy();

          this.material.destroy();
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=8bd35b3e5061ebfc4f3104660fb9a6d0a0446864.js.map