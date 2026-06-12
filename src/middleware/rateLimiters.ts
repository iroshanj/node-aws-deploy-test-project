import rateLimit from "express-rate-limit";
import {CONSTANTS} from  "../config/constants";

export const loginLimiter = rateLimit({

    windowMs: 1 * 60 * 1000, // 1 min

    max: CONSTANTS.LOGIN_RATE_LIMIT,

    message: {
        success: false,
        message:
          "Too many login attempts"
    }
});

export const registerLimiter = rateLimit({

    windowMs: 1 * 60 * 1000,

    max:  CONSTANTS.REGISTER_RATE_LIMIT,

    message: {
        success: false,
        message:
          "Too many register attempts"
    }
});

export const globalLimiter = rateLimit({

    windowMs: 1 * 60 * 1000,

    max: CONSTANTS.GLOBAL_RATE_LIMIT,

    message: {
        success: false,
        message:
          "Too many requests"
    }
});