export default function logEvent(eventType, details) {
  const log = {
    event: eventType,
    timestamp: new Date().toISOString(),
    details,
  };
}
