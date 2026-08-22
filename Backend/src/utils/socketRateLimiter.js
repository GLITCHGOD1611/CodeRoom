const eventLimits = {
  "code-change": {
    max: 30,
    windowMs: 1000,
  },

  "cursor-move": {
    max: 30,
    windowMs: 1000,
  },

  "workspace-message": {
    max: 10,
    windowMs: 1000,
  },

  "typing-start": {
    max: 10,
    windowMs: 1000,
  },

  "typing-stop": {
    max: 10,
    windowMs: 1000,
  },
};

const rateLimitStore = new Map();

const checkRateLimit = (socketId, eventName) => {
  const limit = eventLimits[eventName];

  // Event doesn't have a rate limit
  if (!limit) {
    return {
      allowed: true,
    };
  }

  const key = `${socketId}:${eventName}`;

  const now = Date.now();

  let record = rateLimitStore.get(key);

  /*
  |--------------------------------------------------------------------------
  | First request
  |--------------------------------------------------------------------------
  */

  if (!record) {
    record = {
      count: 1,
      startTime: now,
    };

    rateLimitStore.set(key, record);

    return {
      allowed: true,
    };
  }

  /*
  |--------------------------------------------------------------------------
  | Reset window
  |--------------------------------------------------------------------------
  */

  if (now - record.startTime >= limit.windowMs) {
    record.count = 1;
    record.startTime = now;

    return {
      allowed: true,
    };
  }

  /*
  |--------------------------------------------------------------------------
  | Limit exceeded
  |--------------------------------------------------------------------------
  */

  if (record.count >= limit.max) {
    return {
      allowed: false,
      retryAfter:
        limit.windowMs -
        (now - record.startTime),
    };
  }

  /*
  |--------------------------------------------------------------------------
  | Increment
  |--------------------------------------------------------------------------
  */

  record.count++;

  return {
    allowed: true,
  };
};

/*
|--------------------------------------------------------------------------
| Remove socket data
|--------------------------------------------------------------------------
*/

const removeSocketRateLimit = (socketId) => {
  for (const key of rateLimitStore.keys()) {
    if (key.startsWith(`${socketId}:`)) {
      rateLimitStore.delete(key);
    }
  }
};

module.exports = {
  checkRateLimit,
  removeSocketRateLimit,
};