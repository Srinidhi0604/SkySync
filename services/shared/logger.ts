type Level = 'info' | 'error' | 'warn';

export function log(level: Level, msg: string, meta: Record<string, any> = {}): void {
  const payload = { level, msg, ...meta, ts: new Date().toISOString() };
  console.log(JSON.stringify(payload));
}



