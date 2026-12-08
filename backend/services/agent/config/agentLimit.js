import redis from "../../../shared/redis/redis.js";

const Limits = {
  chat: 10,
  coding: 2,
  pdf: 2,
  ppt: 2,
  image: 2,
  search: 5,
};

export const checkAgentLimit = async (userId, agent) => {
  try {
    const max = Limits[agent] ?? Limits.chat;
    const key = `rate:${userId}:${agent}`;

    const count = await redis.incr(key);

    if (count === 1) {
      await redis.expire(key, 60);
    }

    const timeToLeave = await redis.ttl(key);

    if (count > max) {
      const minutes = Math.floor(timeToLeave / 60);
      const seconds = timeToLeave % 60;
      const time = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
      const error = new Error(`Rate limit exceeded for ${agent} agent.`);

      error.status = 429;
      error.data = {
        success: false,
        agent,
        limit: max,
        remainingTime: timeToLeave,
        retryAfter: time,
        message: `You have reached the ${agent} limit (${max} requests/minute). Try again in ${time}.`,
      };
      throw error;
    }
    return {
      remaining: max - count,
      limit: max,
    };
  } catch (error) {
    throw error;
  }
};
