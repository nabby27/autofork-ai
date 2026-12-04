import { GLOBAL_CONFIG } from "./globalConfig";

export const CLIENT_CONFIG = {
    APP: {
        ...GLOBAL_CONFIG.APP,
    },
    AUTH_PATHS: {
        ...GLOBAL_CONFIG.AUTH,
    },
}