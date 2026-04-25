export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    console.info(`[vestrs] ${message}`, meta ?? {});
  },
  warn(message: string, meta?: Record<string, unknown>) {
    console.warn(`[vestrs] ${message}`, meta ?? {});
  },
  error(message: string, meta?: Record<string, unknown>) {
    console.error(`[vestrs] ${message}`, meta ?? {});
  },
};
