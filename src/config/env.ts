// 환경변수 중앙 관리
export const ENV = {
  // API Endpoints
  BULLMQ_API_URL:
    import.meta.env.VITE_BULLMQ_API_URL ||
    "https://api.aisportstv.co.kr/v1/bullmq",
  CAMERA_API_URL:
    import.meta.env.VITE_CAMERA_API_URL ||
    "https://api.aisportstv.co.kr/v1/camera",
  WS_URL: import.meta.env.VITE_WS_URL || "wss://api.aisportstv.co.kr",

  // WHEP Streaming
  WHEP_BASE_URL:
    import.meta.env.VITE_WHEP_BASE_URL || "https://whep.aisportstv.co.kr",

  // ICE Servers (STUN/TURN)
  STUN_SERVER_URL:
    import.meta.env.VITE_STUN_SERVER_URL || "stun:turn.aisportstv.co.kr:3478",
  TURN_SERVER_URL:
    import.meta.env.VITE_TURN_SERVER_URL || "turn:turn.aisportstv.co.kr:3478",
  TURN_USERNAME: import.meta.env.VITE_TURN_USERNAME || "whep_user",
  TURN_CREDENTIAL: import.meta.env.VITE_TURN_CREDENTIAL || "!whepUser25@",
};

// 개발 모드 체크
export const isDev = import.meta.env.DEV;
export const isProd = import.meta.env.PROD;
