import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ENV } from "../config/env";

const InstallStart = () => {
  const navigate = useNavigate();
  const [serialNumber, setSerialNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    if (!serialNumber.trim()) {
      setError("시리얼 번호를 입력해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${ENV.BULLMQ_API_URL}/camera-install/start`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            serialNumber: serialNumber.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("설치 세션 생성에 실패했습니다.");
      }

      const data = await response.json();

      // 모니터링 페이지로 이동
      navigate(`/monitor/${data.jobId}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading) {
      handleStart();
    }
  };

  const handleSerialNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 영어 대문자와 숫자만 허용
    const filteredValue = value.replace(/[^A-Z0-9]/g, '');
    setSerialNumber(filteredValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // 허용되지 않는 키 입력 방지 (영어 대문자, 숫자, 백스페이스, 삭제, 화살표키, 탭, 엔터만 허용)
    const allowedKeys = /^[A-Z0-9]$/;
    const controlKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Enter'];
    
    if (!allowedKeys.test(e.key) && !controlKeys.includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>🎥 카메라 설치</h1>
          <p style={styles.subtitle}>Arena Platform</p>
        </div>

        <div style={styles.content}>
          <div style={styles.infoBox}>
            <p style={styles.infoText}>
              <strong>설치 준비 사항:</strong>
            </p>
            <ul style={styles.list}>
              <li>카메라 시리얼 번호 확인</li>
              <li>카메라 전원 연결</li>
              <li>네트워크 연결 확인</li>
            </ul>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>시리얼 번호</label>
            <input
              type="text"
              value={serialNumber}
              onChange={handleSerialNumberChange}
              onKeyPress={handleKeyPress}
              onKeyDown={handleKeyDown}
              placeholder="예: BD100A8PAG6380B"
              style={styles.input}
              disabled={loading}
              autoFocus
            />
            {error && <p style={styles.error}>{error}</p>}
          </div>

          <button
            onClick={handleStart}
            disabled={loading || !serialNumber.trim()}
            style={{
              ...styles.button,
              ...(loading || !serialNumber.trim() ? styles.buttonDisabled : {}),
            }}
          >
            {loading ? "시작 중..." : "설치 시작"}
          </button>

          <div style={styles.helpText}>
            <p>💡 설치 프로세스는 자동으로 진행됩니다.</p>
            <p>⏱️ 예상 소요 시간: 약 5~15분</p>
          </div>
        </div>

        <footer style={styles.footer}>
          <p>Arena Platform by 주식회사 호각</p>
        </footer>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    padding: "20px",
  },
  card: {
    background: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
    maxWidth: "500px",
    width: "100%",
    overflow: "hidden",
  },
  header: {
    padding: "40px 40px 20px",
    textAlign: "center",
  },
  title: {
    fontSize: "2.5rem",
    color: "#667eea",
    marginBottom: "10px",
  },
  subtitle: {
    fontSize: "1.1rem",
    color: "#6c757d",
  },
  content: {
    padding: "20px 40px 40px",
  },
  infoBox: {
    background: "#f8f9fa",
    borderRadius: "8px",
    padding: "20px",
    marginBottom: "30px",
  },
  infoText: {
    color: "#495057",
    marginBottom: "10px",
  },
  list: {
    color: "#6c757d",
    paddingLeft: "20px",
    lineHeight: "1.8",
  },
  inputGroup: {
    marginBottom: "30px",
  },
  label: {
    display: "block",
    fontSize: "1rem",
    fontWeight: 600,
    color: "#495057",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "1rem",
    border: "2px solid #e9ecef",
    borderRadius: "8px",
    transition: "all 0.3s ease",
  },
  error: {
    color: "#ef4444",
    fontSize: "0.9rem",
    marginTop: "8px",
  },
  button: {
    width: "100%",
    padding: "14px",
    fontSize: "1.1rem",
    fontWeight: 600,
    color: "#ffffff",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    marginBottom: "20px",
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: "not-allowed",
  },
  helpText: {
    textAlign: "center",
    color: "#6c757d",
    fontSize: "0.9rem",
    lineHeight: "1.8",
  },
  footer: {
    padding: "20px",
    textAlign: "center",
    background: "#f8f9fa",
    color: "#6c757d",
    fontSize: "0.9rem",
  },
};

export default InstallStart;
