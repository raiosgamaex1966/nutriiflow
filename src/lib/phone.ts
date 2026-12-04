export function sanitizeBrPhone(raw: string): {
  sanitized: string | null;
  valid: boolean;
  label: string;
} {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return { sanitized: digits, valid: true, label: `+${digits.slice(0, 2)} (${digits.slice(2, 4)}) ${digits.slice(4)}` };
  }
  if (digits.length === 10 || digits.length === 11) {
    const full = `55${digits}`;
    return { sanitized: full, valid: true, label: `+55 (${digits.slice(0, 2)}) ${digits.slice(2)}` };
  }
  return { sanitized: null, valid: false, label: "Inválido (DDD obrigatório)" };
}

export function resolveSpintax(template: string): string {
  return template.replace(/\{([^{}]+)\}/g, (_, group) => {
    const options = String(group).split("|");
    return options[Math.floor(Math.random() * options.length)] ?? "";
  });
}

export function calculateBulkEtaSeconds(
  contactsCount: number,
  minDelaySec: number,
  maxDelaySec: number,
  batchSize: number,
  batchPauseSec: number
): number {
  if (contactsCount <= 0) return 0;
  const avgDelay = (minDelaySec + maxDelaySec) / 2;
  const messageDelays = Math.max(0, contactsCount - 1) * avgDelay;
  const batches = Math.max(0, Math.floor((contactsCount - 1) / Math.max(1, batchSize)));
  return Math.round(messageDelays + batches * batchPauseSec);
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

export function calculateImc(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm) return 0;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}
