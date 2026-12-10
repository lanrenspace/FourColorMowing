'use strict';
const cloud = require('wx-server-sdk');
const crypto = require('crypto');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

const T_USER = 't_user';
const T_ARCHIVE = 't_player_archive';
const TOKEN_TTL_MS = 7 * 24 * 3600 * 1000;
const MAX_ARCHIVE_JSON = 512 * 1024;

const ok = data => ({ code: 200, message: 'success', data });
const fail = (code, message) => ({ code, message, data: null });

// ---------- token (HMAC-SHA256) ----------
function secret() {
  const s = process.env.TOKEN_SECRET;
  if (!s || s.length < 32) throw new Error('TOKEN_SECRET 未配置');
  return s;
}
const b64url = buf => Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
function signToken(userId, now) {
  const body = b64url(JSON.stringify({ uid: userId, exp: now + TOKEN_TTL_MS }));
  const sig = b64url(crypto.createHmac('sha256', secret()).update(body).digest());
  return `${body}.${sig}`;
}
function verifyToken(token, now) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expect = b64url(crypto.createHmac('sha256', secret()).update(body).digest());
  const a = Buffer.from(sig || ''), b = Buffer.from(expect);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    return p && typeof p.uid === 'string' && p.exp > now ? p.uid : null;
  } catch { return null; }
}

// ---------- 集合自动创建（首次调用） ----------
let collectionsReady = false;
async function ensureCollections() {
  if (collectionsReady) return;
  for (const name of [T_USER, T_ARCHIVE]) {
    try { await db.createCollection(name); } catch (e) { /* 已存在 */ }
  }
  collectionsReady = true;
}

// ---------- actions ----------
async function login(_payload, ctx, now) {
  const openId = ctx.OPENID;
  if (!openId) return fail(401, '无法获取微信身份');
  const found = await db.collection(T_USER).where({ wxOpenId: openId }).limit(1).get();
  let userId, isNewUser = false;
  if (found.data.length) {
    userId = found.data[0].userId;
    await db.collection(T_USER).doc(found.data[0]._id).update({ data: { lastLoginTime: now, updateTime: now } });
  } else {
    userId = 'u_' + crypto.randomBytes(12).toString('hex');
    isNewUser = true;
    await db.collection(T_USER).add({ data: { userId, wxOpenId: openId, createTime: now, lastLoginTime: now, updateTime: now } });
  }
  return ok({ userId, token: signToken(userId, now), isNewUser, serverTime: now });
}

function toArchive(doc) {
  return { userId: doc.userId, gold: doc.gold, level: doc.level, version: doc.version, archiveJson: doc.archiveJson, updateTime: doc.updateTime };
}

async function loadArchive(userId, now) {
  const res = await db.collection(T_ARCHIVE).where({ userId }).limit(1).get();
  if (res.data.length) return ok(toArchive(res.data[0]));
  // 新玩家返回空存档，version=0 表示尚未保存过
  return ok({ userId, gold: 0, level: 1, version: 0, archiveJson: '{}', updateTime: now });
}

async function saveArchive(userId, p, now) {
  if (!p || typeof p !== 'object') return fail(400, '参数错误');
  const { gold, level, version, archiveJson } = p;
  if (!Number.isInteger(gold) || gold < 0) return fail(400, 'gold 非法');
  if (!Number.isInteger(level) || level < 0) return fail(400, 'level 非法');
  if (!Number.isInteger(version) || version < 0) return fail(400, 'version 非法');
  if (typeof archiveJson !== 'string' || archiveJson.length > MAX_ARCHIVE_JSON) return fail(400, 'archiveJson 非法');
  try { JSON.parse(archiveJson); } catch { return fail(400, 'archiveJson 不是合法 JSON'); }

  const col = db.collection(T_ARCHIVE);
  const nextVersion = version + 1;
  if (version === 0) {
    const exists = await col.where({ userId }).limit(1).get();
    if (exists.data.length) return fail(409, '存档版本冲突');
    // 用 userId 作为 _id，保证每个用户只有一份存档（并发插入会因主键冲突失败）
    try {
      await col.add({ data: { _id: userId, userId, gold, level, version: nextVersion, archiveJson, createTime: now, updateTime: now } });
    } catch { return fail(409, '存档版本冲突'); }
    return ok({ saved: true, version: nextVersion, updateTime: now });
  }
  // 乐观锁：仅当库中 version 与客户端一致时更新
  const r = await col.where({ userId, version: _.eq(version) }).update({ data: { gold, level, version: nextVersion, archiveJson, updateTime: now } });
  if (!r.stats || r.stats.updated !== 1) return fail(409, '存档版本冲突');
  return ok({ saved: true, version: nextVersion, updateTime: now });
}

const AUTH_FREE = new Set(['auth.login']);

exports.main = async (event) => {
  const now = Date.now();
  try {
    const { action, token, payload } = event || {};
    if (typeof action !== 'string') return fail(400, '缺少 action');
    await ensureCollections();
    const ctx = cloud.getWXContext();
    if (AUTH_FREE.has(action)) {
      if (action === 'auth.login') return await login(payload, ctx, now);
    }
    const userId = verifyToken(token, now);
    if (!userId) return fail(401, 'Token 失效，请重新登录');
    switch (action) {
      case 'archive.load': return await loadArchive(userId, now);
      case 'archive.save': return await saveArchive(userId, payload, now);
      default: return fail(400, `未知 action: ${action}`);
    }
  } catch (e) {
    console.error('[gameRouter]', e);
    return fail(500, '服务端异常');
  }
};
