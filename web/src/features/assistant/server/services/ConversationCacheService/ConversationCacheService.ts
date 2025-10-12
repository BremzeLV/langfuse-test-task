import { logger, redis } from "@langfuse/shared/src/server";

export class ConversationCacheService {
  private static getCacheKey(key: string): string {
    return `conversation:${key}`;
  }

  public static async get<T>(key: string): Promise<T | null> {
    if (!redis) return null;

    try {
      const cacheKey = this.getCacheKey(key);
      const value = await redis.get(cacheKey);

      if (value) {
        return JSON.parse(value) as T;
      }
    } catch (error) {
      logger.error("Error getting conversation cache", error);
    }

    return null;
  }

  public static async set(key: string, value: unknown): Promise<void> {
    if (!redis) return;

    try {
      const cacheKey = this.getCacheKey(key);
      await redis.set(cacheKey, JSON.stringify(value));
    } catch (error) {
      logger.error("Error setting conversation cache", error);
    }
  }
}
