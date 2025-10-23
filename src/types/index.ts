// 설치 세션 타입
export interface InstallSession {
  jobId: string;
  serialNumber: string;
  partnerId: string;
  deviceId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  currentStep: number;
  createdAt: string;
  updatedAt: string;
}

// 설치 단계 타입
export interface InstallStep {
  step: number;
  name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  automated: boolean;
  duration?: number;
}

// WebSocket 이벤트 타입
export interface InstallProgressEvent {
  jobId: string;
  step: number;
  status: string;
  message: string;
  data?: any;
}

export interface InstallErrorEvent {
  jobId: string;
  step: number;
  error: string;
  message: string;
}

// PTZ 제어 타입
export interface PTZCommand {
  action: 'up' | 'down' | 'left' | 'right' | 'zoomIn' | 'zoomOut' | 'stop';
  speed?: number;
}

// 포커스 제어 타입
export interface FocusCommand {
  mode: 'auto' | 'manual';
  direction?: 'near' | 'far' | 'stop';
  speed?: number;
}

// 이미지 조정 타입
export interface ImageAdjustment {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  sharpness?: number;
}

