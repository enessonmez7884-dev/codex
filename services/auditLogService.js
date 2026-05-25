function logSecurityEvent(event, meta = {}) {
  const payload = {
    ts: new Date().toISOString(),
    event,
    ...meta
  };
  process.stdout.write(`[AUDIT] ${JSON.stringify(payload)}\n`);
}

module.exports = {
  logSecurityEvent
};
