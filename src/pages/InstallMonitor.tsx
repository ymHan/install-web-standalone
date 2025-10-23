import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { ENV } from "../config/env";
import type {
  InstallStep,
  PTZCommand,
  FocusCommand,
  ImageAdjustment,
} from "../types";

// 13단계 프로세스 정의
const INSTALL_STEPS: InstallStep[] = [
  {
    step: 0,
    name: "사이트 접속",
    description: "설치 시작",
    status: "completed",
    automated: false,
  },
  {
    step: 1,
    name: "시리얼 입력",
    description: "카메라 시리얼 번호 입력",
    status: "completed",
    automated: false,
  },
  {
    step: 2,
    name: "세션 생성",
    description: "InstallSession 생성",
    status: "pending",
    automated: true,
  },
  {
    step: 3,
    name: "카메라 연결",
    description: "RTMP 연결 대기",
    status: "pending",
    automated: true,
  },
  {
    step: 4,
    name: "IP 추출",
    description: "Publisher IP 추출",
    status: "pending",
    automated: true,
  },
  {
    step: 5,
    name: "네트워크 확인",
    description: "카메라 API 연결 확인",
    status: "pending",
    automated: true,
  },
  {
    step: 6,
    name: "시리얼 검증",
    description: "시리얼 번호 매칭",
    status: "pending",
    automated: true,
  },
  {
    step: 7,
    name: "MAC 추출",
    description: "MAC 주소 추출 및 저장",
    status: "pending",
    automated: true,
  },
  {
    step: 8,
    name: "RTMP 변경",
    description: "RTMP URL 변경",
    status: "pending",
    automated: true,
  },
  {
    step: 9,
    name: "RTSP Pull",
    description: "RTSP Pull 설정",
    status: "pending",
    automated: true,
  },
  {
    step: 10,
    name: "WHEP 준비",
    description: "WHEP 스트리밍 활성화",
    status: "pending",
    automated: true,
  },
  {
    step: 11,
    name: "카메라 제어",
    description: "PTZ/포커스/이미지 조정",
    status: "pending",
    automated: false,
  },
  {
    step: 12,
    name: "설정 완료",
    description: "설치 완료 확인",
    status: "pending",
    automated: false,
  },
];

const InstallMonitor = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();

  // 상태 관리
  const [steps, setSteps] = useState<InstallStep[]>(INSTALL_STEPS);
  const [currentStep, setCurrentStep] = useState(2);
  const [sessionData, setSessionData] = useState<any>(null);
  const [error, setError] = useState("");
  const [whepUrl, setWhepUrl] = useState("");
  const [isWhepReady, setIsWhepReady] = useState(false);

  // 비디오 및 WebSocket 참조
  const videoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);

  // WebSocket 연결
  useEffect(() => {
    if (!jobId) return;

    const socket = io(ENV.WS_URL, {
      transports: ["websocket"],
      query: { jobId },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("WebSocket 연결됨");
    });

    socket.on("install:progress", (data) => {
      console.log("Progress:", data);
      handleProgressUpdate(data);
    });

    socket.on("install:error", (data) => {
      console.error("Error:", data);
      setError(data.message || "설치 중 오류가 발생했습니다.");
      updateStepStatus(data.step, "error");
    });

    socket.on("install:completed", (data) => {
      console.log("Installation completed:", data);
      setCurrentStep(13);
      updateStepStatus(12, "completed");
    });

    return () => {
      socket.disconnect();
    };
  }, [jobId]);

  // 진행 상태 업데이트
  const handleProgressUpdate = (data: any) => {
    const { step, status, partnerId, deviceId } = data;

    setCurrentStep(step);
    updateStepStatus(
      step,
      status === "completed" ? "completed" : "in_progress"
    );

    // WHEP URL 설정 (Step 10에서)
    if (step === 10 && partnerId && deviceId) {
      const url = `${ENV.WHEP_BASE_URL}/${partnerId}/${deviceId}`;
      setWhepUrl(url);
      setIsWhepReady(true);
      setSessionData({ ...sessionData, partnerId, deviceId });
    }
  };

  // 단계 상태 업데이트
  const updateStepStatus = (step: number, status: InstallStep["status"]) => {
    setSteps((prev) =>
      prev.map((s) => (s.step === step ? { ...s, status } : s))
    );
  };

  // WHEP 플레이어 시작
  const startWhepPlayer = async () => {
    if (!whepUrl || !videoRef.current) return;

    try {
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: ENV.STUN_SERVER_URL },
          {
            urls: ENV.TURN_SERVER_URL,
            username: ENV.TURN_USERNAME,
            credential: ENV.TURN_CREDENTIAL,
          },
        ],
      });

      peerConnectionRef.current = pc;

      pc.ontrack = (event) => {
        if (videoRef.current) {
          videoRef.current.srcObject = event.streams[0];
        }
      };

      pc.oniceconnectionstatechange = () => {
        console.log("ICE Connection State:", pc.iceConnectionState);
      };

      // Offer 생성
      pc.addTransceiver("video", { direction: "recvonly" });
      pc.addTransceiver("audio", { direction: "recvonly" });

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // WHEP 서버로 Offer 전송
      const response = await fetch(whepUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/sdp",
        },
        body: offer.sdp,
      });

      if (!response.ok) {
        throw new Error("WHEP 연결 실패");
      }

      const answerSdp = await response.text();
      await pc.setRemoteDescription({
        type: "answer",
        sdp: answerSdp,
      });

      console.log("WHEP 플레이어 시작 성공");
    } catch (err) {
      console.error("WHEP 플레이어 오류:", err);
      setError("비디오 스트리밍 연결에 실패했습니다.");
    }
  };

  // WHEP URL이 준비되면 자동 재생
  useEffect(() => {
    if (isWhepReady && whepUrl) {
      startWhepPlayer();
    }

    return () => {
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
    };
  }, [isWhepReady, whepUrl]);

  // PTZ 제어
  const handlePTZ = async (command: PTZCommand) => {
    if (!sessionData?.deviceId) return;

    try {
      await fetch(`${ENV.CAMERA_API_URL}/ptz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: sessionData.deviceId,
          ...command,
        }),
      });
    } catch (err) {
      console.error("PTZ 제어 오류:", err);
    }
  };

  // 포커스 제어
  const handleFocus = async (command: FocusCommand) => {
    if (!sessionData?.deviceId) return;

    try {
      await fetch(`${ENV.CAMERA_API_URL}/focus`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: sessionData.deviceId,
          ...command,
        }),
      });
    } catch (err) {
      console.error("포커스 제어 오류:", err);
    }
  };

  // 설치 완료
  const handleComplete = () => {
    if (window.confirm("설치를 완료하시겠습니까?")) {
      updateStepStatus(12, "completed");
      setTimeout(() => {
        alert("설치가 완료되었습니다! ✅");
        navigate("/");
      }, 1000);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📹 카메라 설치 진행 중</h1>
        <p style={styles.jobId}>Job ID: {jobId}</p>
      </div>

      {error && <div style={styles.errorBanner}>❌ {error}</div>}

      <div style={styles.content}>
        {/* 진행 단계 */}
        <div style={styles.stepsPanel}>
          <h2 style={styles.panelTitle}>설치 단계</h2>
          <div style={styles.stepsList}>
            {steps.map((step) => (
              <div
                key={step.step}
                style={{
                  ...styles.stepItem,
                  ...(step.step === currentStep ? styles.stepItemActive : {}),
                  ...(step.status === "completed"
                    ? styles.stepItemCompleted
                    : {}),
                  ...(step.status === "error" ? styles.stepItemError : {}),
                }}
              >
                <div style={styles.stepIcon}>
                  {step.status === "completed"
                    ? "✅"
                    : step.status === "error"
                    ? "❌"
                    : step.automated
                    ? "🤖"
                    : "👤"}
                </div>
                <div style={styles.stepContent}>
                  <div style={styles.stepName}>
                    {step.step}. {step.name}
                  </div>
                  <div style={styles.stepDesc}>{step.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 비디오 플레이어 */}
        {isWhepReady && (
          <div style={styles.videoPanel}>
            <h2 style={styles.panelTitle}>실시간 영상</h2>
            <div style={styles.videoContainer}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={styles.video}
              />
            </div>

            {/* PTZ 제어 */}
            {currentStep >= 10 && (
              <div style={styles.controlsContainer}>
                <div style={styles.controlSection}>
                  <h3 style={styles.controlTitle}>PTZ 제어</h3>
                  <div style={styles.ptzGrid}>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handlePTZ({ action: "up" })}
                    >
                      ⬆️ 위
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handlePTZ({ action: "zoomIn" })}
                    >
                      🔍 줌인
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handlePTZ({ action: "left" })}
                    >
                      ⬅️ 왼쪽
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handlePTZ({ action: "stop" })}
                    >
                      ⏹️ 정지
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handlePTZ({ action: "right" })}
                    >
                      ➡️ 오른쪽
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handlePTZ({ action: "down" })}
                    >
                      ⬇️ 아래
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handlePTZ({ action: "zoomOut" })}
                    >
                      🔎 줌아웃
                    </button>
                  </div>
                </div>

                <div style={styles.controlSection}>
                  <h3 style={styles.controlTitle}>포커스 제어</h3>
                  <div style={styles.focusButtons}>
                    <button
                      style={styles.controlBtn}
                      onClick={() => handleFocus({ mode: "auto" })}
                    >
                      🎯 자동 포커스
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() =>
                        handleFocus({ mode: "manual", direction: "near" })
                      }
                    >
                      ➖ 근거리
                    </button>
                    <button
                      style={styles.controlBtn}
                      onClick={() =>
                        handleFocus({ mode: "manual", direction: "far" })
                      }
                    >
                      ➕ 원거리
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 완료 버튼 */}
      {currentStep >= 11 && (
        <div style={styles.footer}>
          <button style={styles.completeBtn} onClick={handleComplete}>
            ✅ 설치 완료
          </button>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    background: "#f8f9fa",
  },
  header: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "#ffffff",
    padding: "30px 20px",
    textAlign: "center",
  },
  title: {
    fontSize: "2rem",
    marginBottom: "10px",
  },
  jobId: {
    fontSize: "0.9rem",
    opacity: 0.9,
  },
  errorBanner: {
    background: "#fee",
    color: "#c00",
    padding: "15px",
    textAlign: "center",
    fontWeight: 600,
  },
  content: {
    display: "grid",
    gridTemplateColumns: "400px 1fr",
    gap: "20px",
    padding: "20px",
    maxWidth: "1400px",
    margin: "0 auto",
  },
  stepsPanel: {
    background: "#ffffff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    height: "fit-content",
  },
  panelTitle: {
    fontSize: "1.3rem",
    marginBottom: "20px",
    color: "#667eea",
  },
  stepsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  stepItem: {
    display: "flex",
    gap: "12px",
    padding: "12px",
    borderRadius: "8px",
    background: "#f8f9fa",
    transition: "all 0.3s ease",
  },
  stepItemActive: {
    background: "#e7f3ff",
    border: "2px solid #667eea",
  },
  stepItemCompleted: {
    background: "#d4edda",
  },
  stepItemError: {
    background: "#f8d7da",
  },
  stepIcon: {
    fontSize: "1.5rem",
  },
  stepContent: {
    flex: 1,
  },
  stepName: {
    fontWeight: 600,
    color: "#495057",
    marginBottom: "4px",
  },
  stepDesc: {
    fontSize: "0.9rem",
    color: "#6c757d",
  },
  videoPanel: {
    background: "#ffffff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  videoContainer: {
    background: "#000",
    borderRadius: "8px",
    overflow: "hidden",
    marginBottom: "20px",
  },
  video: {
    width: "100%",
    height: "auto",
    display: "block",
  },
  controlsContainer: {
    display: "grid",
    gap: "20px",
  },
  controlSection: {
    padding: "15px",
    background: "#f8f9fa",
    borderRadius: "8px",
  },
  controlTitle: {
    fontSize: "1.1rem",
    marginBottom: "15px",
    color: "#495057",
  },
  ptzGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
  },
  focusButtons: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
  },
  controlBtn: {
    padding: "12px",
    background: "#ffffff",
    border: "2px solid #e9ecef",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600,
    transition: "all 0.3s ease",
  },
  footer: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    background: "#ffffff",
    padding: "20px",
    boxShadow: "0 -2px 8px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  completeBtn: {
    padding: "14px 40px",
    fontSize: "1.1rem",
    fontWeight: 600,
    color: "#ffffff",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
};

export default InstallMonitor;
