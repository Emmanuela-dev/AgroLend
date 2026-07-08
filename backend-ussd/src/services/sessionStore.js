/**
 * In-memory USSD session store.
 *
 * For production, swap this out for Redis or a database.
 * Sessions expire after 10 minutes of inactivity (Africa's Talking
 * will time the USSD session out first anyway, but we clean up locally).
 */
const EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

const sessions = new Map();

function get(sessionId) {
  const entry = sessions.get(sessionId);
  if (!entry) return null;
  if (Date.now() - entry.updatedAt > EXPIRY_MS) {
    sessions.delete(sessionId);
    return null;
  }
  return entry.data;
}

function set(sessionId, data) {
  sessions.set(sessionId, { data, updatedAt: Date.now() });
}

function del(sessionId) {
  sessions.delete(sessionId);
}

module.exports = { get, set, del };
