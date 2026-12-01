import { db } from './database.js';

export const users = {
  count: () => db.prepare('SELECT COUNT(*) AS n FROM users').get().n,
  byUsername: (username) => db.prepare('SELECT * FROM users WHERE username = ?').get(username),
  byId: (id) => db.prepare('SELECT id, username FROM users WHERE id = ?').get(id),
  create: (id, username, createdAt) => db.prepare('INSERT INTO users (id, username, created_at) VALUES (?, ?, ?)').run(id, username, createdAt),
};

export const credentials = {
  forUser: (userId) => db.prepare('SELECT * FROM credentials WHERE user_id = ?').all(userId),
  forUserById: (credentialId, userId) => db.prepare('SELECT * FROM credentials WHERE id = ? AND user_id = ?').get(credentialId, userId),
  save: (value) => db.prepare(`INSERT OR REPLACE INTO credentials
    (id, user_id, public_key, counter, transports, device_type, backed_up, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(value.id, value.userId, value.publicKey, value.counter, value.transports,
    value.deviceType, value.backedUp, value.createdAt),
  updateCounter: (id, counter) => db.prepare('UPDATE credentials SET counter = ? WHERE id = ?').run(counter, id),
  countForUser: (userId) => db.prepare('SELECT COUNT(*) AS n FROM credentials WHERE user_id = ?').get(userId).n,
};

export const ceremonies = {
  save: (sid, username, challenge, kind, expiresAt, currentTime) => {
    db.prepare('DELETE FROM ceremonies WHERE expires_at <= ?').run(currentTime);
    db.prepare('INSERT OR REPLACE INTO ceremonies (sid, username, challenge, kind, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(sid, username, challenge, kind, expiresAt);
  },
  take: (sid, username, kind, currentTime) => {
    const row = db.prepare('SELECT * FROM ceremonies WHERE sid = ? AND username = ? AND kind = ? AND expires_at > ?').get(sid, username, kind, currentTime);
    if (row) db.prepare('DELETE FROM ceremonies WHERE sid = ?').run(sid);
    return row;
  },
};

export const sessions = {
  create: (value) => db.prepare(`INSERT INTO sessions (token_hash, user_id, created_at, last_verified_at, context, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)`).run(value.tokenHash, value.userId, value.createdAt, value.lastVerifiedAt, value.context, value.expiresAt),
  byTokenHash: (hash, time) => db.prepare('SELECT * FROM sessions WHERE token_hash = ? AND expires_at > ?').get(hash, time),
  updateContext: (hash, context, lastVerifiedAt) => db.prepare('UPDATE sessions SET context = ?, last_verified_at = ? WHERE token_hash = ?').run(context, lastVerifiedAt, hash),
  remove: (hash) => db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash),
};
