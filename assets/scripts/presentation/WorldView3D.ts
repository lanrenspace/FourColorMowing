import { Camera, Color, Layers, Material, Mesh, MeshRenderer, Node, Vec3, gfx, utils } from 'cc';
import { Game, VIEW_CENTER } from '../core/simulation';
import { isBlack } from '../core/color';
import { CorridorBoss } from '../core/balance';

type Tint = [number, number, number];
const RGB: Record<string, Tint> = { r: [0.94,0.25,0.32], g: [0.23,0.78,0.52], b: [0.26,0.48,0.93], k: [0.12,0.15,0.22], ivory: [0.89,0.88,0.78] };
/** 设计稿配色：#FF3B5C / #2EE68A / #3B82F6 / 黑化 #8B5CF6。 */
const BOSS_RGB: Record<string, Tint> = { r: [1,0.23,0.36], g: [0.18,0.9,0.54], b: [0.23,0.51,0.96], k: [0.55,0.36,0.96] };
const BOSS_LAYERS: readonly [number, number, number][] = [[40, 16, 0], [27, 24, 3], [13, 34, 6]];
const COS = Math.cos(Math.PI * 25 / 180), SIN = Math.sin(Math.PI * 25 / 180);
/** Pooled meshes and a repeating floor rendered relative to the player's world position. */
export class WorldView3D {
  readonly camera: Camera;
  private world: Node;
  private material: Material;
  private meshes = new Map<string, Mesh>();
  private actors: Node[] = [];
  private hero: Node;
  private stage: Node;
  private arenaFloor!: Node;
  private heroParts: Node[] = [];
  private muzzle!: Node;
  private bossSpin = 0;
  private lastTime = 0;
  constructor(parent: Node) {
    this.world = new Node('PrismWorld3D'); parent.addChild(this.world);
    const cameraNode = new Node('WorldCamera'); parent.addChild(cameraNode);
    cameraNode.setPosition(640,360-1000*SIN,1000*COS);
    cameraNode.lookAt(new Vec3(640,360,0), new Vec3(0,1,0));
    this.camera = cameraNode.addComponent(Camera); this.camera.projection = Camera.ProjectionType.ORTHO;
    this.camera.orthoHeight=360; this.camera.near=1; this.camera.far=2200;
    this.camera.priority=0; this.camera.visibility=Layers.Enum.DEFAULT;
    this.camera.clearFlags=Camera.ClearFlag.SOLID_COLOR; this.camera.clearColor=new Color(13,20,32,255);
    this.material=new Material(); this.material.initialize({effectName:'builtin-unlit', defines:{USE_VERTEX_COLOR:true}});
    this.stage=new Node('Arena'); this.world.addChild(this.stage);
    this.makeArena();
    this.hero=new Node('IvoryPrism'); this.world.addChild(this.hero);
    this.heroParts.push(this.part(this.hero,'hero-body',this.crystal('hero-body',4,18,24,RGB.ivory),0,0,8));
    ['r','g','b'].forEach((key,i)=>{const a=Math.PI/2+i*Math.PI*2/3;this.heroParts.push(this.part(this.hero,'wing-'+key,this.crystal(key+'wing',3,12,20,RGB[key]),Math.cos(a)*23,Math.sin(a)*23,8));});
    this.muzzle=this.part(this.hero,'muzzle-flare',this.crystal('muzzle-flare',5,8,8,[1,0.88,0.55]),0,32,17);this.muzzle.active=false;
    this.part(this.hero,'dark-core',this.crystal('dark-core',3,7,8,RGB.k),0,0,32);
    for(let i=0;i<24;i++) {const actor=new Node('Enemy-'+i); this.world.addChild(actor); actor.addComponent(MeshRenderer).setMaterial(this.material,0); actor.active=false; this.actors.push(actor);}
  }
  private part(parent:Node,name:string,mesh:Mesh,x=0,y=0,z=0):Node {
    const n=new Node(name); n.layer=Layers.Enum.DEFAULT; parent.addChild(n);n.setPosition(x,y,z);
    const r=n.addComponent(MeshRenderer);r.mesh=mesh;r.setMaterial(this.material,0);return n;
  }
  private crystal(key:string,sides:number,radius:number,height:number,tint:Tint):Mesh {
    const cached=this.meshes.get(key);if(cached)return cached;
    const positions:number[]=[],colors:number[]=[],indices:number[]=[];
    const add=(x:number,y:number,z:number,k:number)=>{positions.push(x,y,z);colors.push(tint[0]*k,tint[1]*k,tint[2]*k,1);};
    for(let i=0;i<sides;i++) {
      const a=i*Math.PI*2/sides+Math.PI/2,b=(i+1)*Math.PI*2/sides+Math.PI/2;
      const n=positions.length/3,k=0.64+0.3*(Math.sin(a+0.6)*0.5+0.5);
      add(Math.cos(a)*radius,Math.sin(a)*radius,3,k);add(Math.cos(b)*radius,Math.sin(b)*radius,3,k);add(0,0,height,Math.min(1,k+0.14));
      indices.push(n,n+1,n+2);
      const m=positions.length/3;
      add(Math.cos(a)*radius,Math.sin(a)*radius,0,0.45);add(Math.cos(b)*radius,Math.sin(b)*radius,0,0.45);add(Math.cos(b)*radius,Math.sin(b)*radius,3,k);add(Math.cos(a)*radius,Math.sin(a)*radius,3,k);
      indices.push(m,m+1,m+2,m,m+2,m+3);
    }
    const mesh=utils.createMesh({positions,colors,indices,primitiveMode:gfx.PrimitiveMode.TRIANGLE_LIST});this.meshes.set(key,mesh);return mesh;
  }
  /** 首领分层外甲：layer 0 外层 / 1 中层 / 2 内核；单色首领逐层提亮以拉开层次。 */
  private bossMesh(p: CorridorBoss, layer: 0 | 1 | 2, flashing: boolean): Mesh {
    const c = p.colors[Math.min(layer, p.colors.length - 1)], base = BOSS_RGB[c];
    const lift = p.colors.length === 1 ? layer * 0.18 : 0;
    const tint: Tint = flashing ? [1,1,1] : [base[0]+(1-base[0])*lift, base[1]+(1-base[1])*lift, base[2]+(1-base[2])*lift];
    const [radius, height] = BOSS_LAYERS[layer];
    return this.crystal(`boss-${layer}-${p.sides[layer]}-${flashing ? 'flash' : c + lift}`, p.sides[layer], radius, height, tint);
  }
  private bossChild(node: Node, name: string, z: number): Node {
    return node.getChildByName(name) ?? this.part(node, name, this.crystal('dark-core',3,7,8,RGB.k), 0, 0, z);
  }
  // Local +Y faces the target. Bake all plates into one pooled renderer per enemy.
  private enemyHull(kind: 'shooter' | 'charger' | 'fan', hue: string, flash: boolean): Mesh {
    const key = `hull-${kind}-${flash ? 'flash' : hue}`;
    const cached = this.meshes.get(key);
    if (cached) return cached;
    const base: Tint = flash ? [1,1,1] : BOSS_RGB[hue];
    const dark: Tint = flash ? [0.52,0.6,0.7] : [0.055,0.08,0.14];
    const shine: Tint = [0.65+base[0]*0.35,0.65+base[1]*0.35,0.65+base[2]*0.35];
    const positions: number[] = [], colors: number[] = [], indices: number[] = [];
    // Convex plates, counterclockwise. Keep the relief shallow under the tilted camera.
    const plate = (points: number[], z: number, tint: Tint): void => {
      const start = positions.length / 3;
      for (let i=0; i<points.length; i+=2) {
        positions.push(points[i], points[i+1], z);
        colors.push(...tint, 1);
        if (i >= 4) indices.push(start, start+i/2-1, start+i/2);
      }
    };
    const hex = (x: number, y: number, r: number, z: number, tint: Tint): void => {
      const w = r * 0.866, h = r / 2;
      plate([x,y+r,x-w,y+h,x-w,y-h,x,y-r,x+w,y-h,x+w,y+h], z, tint);
    };
    const r = kind === 'charger' ? 12 : 17;
    if (kind !== 'fan') {
      hex(0,0,r,0,base);
      hex(0,0,r-3,0.6,dark);
    }
    if (kind === 'charger') {
      plate([0,21,-6,6,0,1,6,6],1,base);
      plate([0,18,-2,7,2,7],1.4,shine);
      plate([-8,7,-16,-15,-5,-8],1,base);
      plate([8,7,5,-8,16,-15],1,base);
      plate([-4,-9,0,-18,4,-9],1,shine);
    } else if (kind === 'fan') {
      // Three separated vanes share a diamond hub; local +Y is the volley axis.
      for (const a of [-0.95, 0, 0.95]) {
        const c = Math.cos(a), s = Math.sin(a);
        const points = [0,-6, 6,8, 0,15, -6,8];
        for (let j=0; j<points.length; j+=2) {
          const x = points[j], y = points[j+1] + 5;
          points[j] = x*c-y*s;
          points[j+1] = x*s+y*c-5;
        }
        plate(points,0,base);
      }
      plate([0,-16, 9,-6, 0,3, -9,-6],1.5,base);
    } else {
      plate([-5,3,5,3,5,19,-5,19],1,base);
      plate([-3,13,3,13,3,17,-3,17],1.5,shine);
      for (const x of [-14,14]) plate([x-3,-6,x+3,-6,x+3,6,x-3,6],1,base);
    }
    if (kind !== 'fan') {
      hex(0,0,r*0.52,2,base);
      hex(0,0,r*0.28,2.6,shine);
    }
    const mesh = utils.createMesh({positions, colors, indices, primitiveMode:gfx.PrimitiveMode.TRIANGLE_LIST});
    this.meshes.set(key, mesh);
    return mesh;
  }
  private makeArena():void {
    const positions:number[]=[],colors:number[]=[],indices:number[]=[];
    const quad=(x:number,y:number,w:number,h:number,z:number,t:Tint)=>{const n=positions.length/3;positions.push(x,360+(y-360)/COS,z,x+w,360+(y-360)/COS,z,x+w,360+(y+h-360)/COS,z,x,360+(y+h-360)/COS,z);for(let i=0;i<4;i++)colors.push(...t,1);indices.push(n,n+1,n+2,n,n+2,n+3);};
    quad(-600,-380,2480,1480,-7,[0.07,0.1,0.15]);
    for (let row = 0; row < 34; row++) for (let column = 0; column < 57; column++) {
      const x = -600 + column * 44, y = -380 + row * 44;
      const tone = (row + column) % 3;
      quad(x + 1, y + 1, 42, 42, -3, [0.105 + tone * 0.004, 0.147 + tone * 0.004, 0.205 + tone * 0.005]);
      if (row % 6 === 0 && column % 6 === 0) quad(x + 17, y + 17, 10, 10, -2, [0.23, 0.30, 0.38]);
    }


    const mesh=utils.createMesh({positions,colors,indices});this.meshes.set('arena-corridor',mesh);this.arenaFloor=this.part(this.stage,'StoneFloor',mesh);
    const gardenColors=colors.map((value,i)=>i%4===3?value:value*([0.82,1.16,1.04][i%4]));
    this.meshes.set('arena-garden',utils.createMesh({positions,colors:gardenColors,indices}));

  }
  get shakeTargetNode(): Node { return this.world; }
  resize(height:number):void {this.camera.orthoHeight=height;}
  render(game:Game,time:number,lowEffects=false):void {
    const battle = game.phase === 'battle' || game.phase === 'paused' || game.phase === 'shop';
    this.stage.active = battle;
    const frameDt = Math.max(0, Math.min(0.1, time - this.lastTime)); this.lastTime = time;
    const enragedBoss = game.enemies.some(e => e.boss && e.hp < e.maxHp / 2);
    if (game.phase === 'battle' && !lowEffects) this.bossSpin += frameDt * (enragedBoss ? 1.6 : 1);
    const offsetX = VIEW_CENTER.x - game.player.x, offsetY = VIEW_CENTER.y - game.player.y;
    if (battle) {
      const period = 6 * 44;
      this.stage.setPosition(offsetX - Math.round(offsetX / period) * period,
        (offsetY - Math.round(offsetY / period) * period) / COS, 0);
    }
    this.arenaFloor.getComponent(MeshRenderer)!.mesh=this.meshes.get(`arena-${game.run.chapter}`)!;
    this.hero.active = game.phase === 'shop';
    if(battle){
      const recoil = lowEffects ? 0 : game.player.recoil / 0.12, hit = lowEffects ? 0 : game.player.hitTime / 0.22;
      const kick = Math.sin(recoil * Math.PI) * 5;
      this.hero.setPosition(VIEW_CENTER.x - Math.cos(game.player.facing) * kick,360+(VIEW_CENTER.y-360)/COS - Math.sin(game.player.facing) * kick / COS,5+hit * 5+Math.sin(time*8)*0.8);
      this.hero.setScale(1 + hit * 0.2 + recoil * 0.08,(1 - hit * 0.12)/COS,1 + recoil * 0.25);
      this.hero.setRotationFromEuler(hit * 14,0,game.player.facing*180/Math.PI-90);
      const firing=lowEffects?0:Math.max(0,Math.sin((1-recoil)*Math.PI));
      this.muzzle.active=firing>0.08;
      if(this.muzzle.active)this.muzzle.setScale(0.65+firing*0.8,0.65+firing*0.8,0.7+firing*0.9);
    }
    else {this.hero.setPosition(241,360+(403-360)/COS,5);this.hero.setScale(2.05,2.05/COS,2.05);this.hero.setRotationFromEuler(0,0,Math.sin(time*.4)*8);this.muzzle.active=false;}
    this.heroParts[0].getComponent(MeshRenderer)!.mesh=game.player.hitTime > 0 && !lowEffects ? this.crystal('hero-flash',4,18,24,[1,1,1]) : this.crystal(isBlack(game.ratio)?'hero-black':'hero-body',4,18,24,isBlack(game.ratio)?RGB.k:RGB.ivory);
    this.heroParts.slice(1).forEach((n,i)=>{
      const a=Math.PI/2+i*Math.PI*2/3, flutter=Math.sin(time*7+i*Math.PI*2/3)*1.8;
      const spread=game.player.recoil>0&&!lowEffects?Math.max(0,Math.sin((1-game.player.recoil/0.12)*Math.PI))*3:0;
      n.setPosition(Math.cos(a)*(23+flutter+spread),Math.sin(a)*(23+flutter+spread),8+Math.sin(time*4+i*2.1)*(lowEffects?0.5:1.5)+spread*0.5);
      n.setRotationFromEuler(0,0,Math.sin(time*5+i*2.1)*(lowEffects?2:6)+spread*0.8);
    });
    while(this.actors.length<game.enemies.length){const n=new Node('Enemy');this.world.addChild(n);n.addComponent(MeshRenderer).setMaterial(this.material,0);this.actors.push(n);}
    for(let i=0;i<this.actors.length;i++){
      const node=this.actors[i],e=game.enemies[i];node.active=battle&&!!e;if(!e)continue;
      const type=e.kind;
      const flashing = e.hitTime > 0 && !lowEffects;
      const hit = lowEffects ? 0 : e.hitTime / 0.18, recoil = lowEffects ? 0 : e.recoil / 0.16;
      const brain = e.boss;
      const sides = game.run.chapter === 'garden' ? 8 : 6;
      node.getComponent(MeshRenderer)!.mesh = brain ? this.bossMesh(brain.profile, 0, flashing)
        : type === 'boss' ? this.crystal(`boss-${sides}-${flashing ? 'flash' : e.color}`, sides, 34, 46, flashing ? [1,1,1] : RGB[e.color])
        : this.enemyHull(type, e.color, flashing);
      const midLayer = brain ? this.bossChild(node, 'BossMid', BOSS_LAYERS[1][2]) : node.getChildByName('BossMid');
      const coreLayer = brain ? this.bossChild(node, 'BossCore', BOSS_LAYERS[2][2]) : node.getChildByName('BossCore');
      if (midLayer) midLayer.active = !!brain;
      if (coreLayer) coreLayer.active = !!brain;
      if (brain && midLayer && coreLayer) {
        // 外层 +28°/s、中层 −45°/s、内核 +60°/s；子节点继承外层旋转，故减去外层角度。
        midLayer.getComponent(MeshRenderer)!.mesh = this.bossMesh(brain.profile, 1, flashing);
        coreLayer.getComponent(MeshRenderer)!.mesh = this.bossMesh(brain.profile, 2, flashing);
        const power = !lowEffects && e.warning > 0 ? 1 - e.warning / brain.warnTotal : 0;
        const opening = 1 + power * (brain.special ? 0.32 : 0.12);
        midLayer.setScale(opening,opening,1);
        const core = 1 + power * 0.42;
        coreLayer.setScale(core,core,1);
        midLayer.setRotationFromEuler(0, 0, -73 * this.bossSpin + power * 45);
        coreLayer.setRotationFromEuler(0, 0, 32 * this.bossSpin);
      }
      const pulse = e.warning > 0 && !lowEffects ? Math.sin(game.totalSeconds * 12) * 0.05 : 0;
      const scale=(e.elite?1.35:1)*(1+hit*0.24+recoil*0.14+pulse);
      node.setPosition(e.x + offsetX + Math.sin(hit * Math.PI * 3) * hit * 5,360+(e.y + offsetY-360)/COS,hit*8 + recoil*4);
      node.setScale(scale,scale/COS*(1-hit*0.18),e.chargeTime>0?1.35:1);
      node.setRotationFromEuler(hit*18+(lowEffects?0:Math.sin(time*10+i)*pulse*30),0,brain?28*this.bossSpin:e.kind==='charger'?Math.atan2(e.chargeY,e.chargeX)*180/Math.PI-90:Math.atan2(game.player.y-e.y,game.player.x-e.x)*180/Math.PI-90);
    }
  }
  destroy():void {for(const mesh of this.meshes.values())mesh.destroy();this.material.destroy();}
}
