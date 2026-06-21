import { ConfirmModal } from "./ConfirmModal";
import { Toast } from "./Toast";

export function AuthView({
  loading,
  isRegister,
  msg,
  email,
  password,
  confirmPassword,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
  onGoogleAuth,
  onToggleRegister,
}) {
  return (
    <div className="main-container">
      <Toast />
      <ConfirmModal />
      <div className="cyber-grid"></div>
      <div className="content-wrapper">
        <div className="robot-wrapper">
          <div className="robot-display">
            <div className="robot-outer-ring"></div>
            <div className="robot-core">
              <div className="robot-eyes-container">
                <div className="robot-eye"></div>
                <div className="robot-eye"></div>
              </div>
            </div>
          </div>
          <p className="robot-text">
            {loading ? "SYNCING..." : "SYSTEM_ONLINE"}
          </p>
        </div>

        <div className="login-card">
          <h2 style={{ color: "var(--primary-color)" }}>
            {isRegister ? "// REGISTER" : "// LOGIN"}
          </h2>
          {msg.text && <div className={`alert ${msg.type}`}>{msg.text}</div>}
          <form onSubmit={onSubmit}>
            <input
              type="email"
              required
              placeholder="EMAIL"
              className="form-input"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
            />
            <input
              type="password"
              required
              placeholder="PASSWORD"
              className="form-input"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
            />
            {isRegister && (
              <input
                type="password"
                required
                placeholder="CONFIRM"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => onConfirmPasswordChange(e.target.value)}
              />
            )}
            <button type="submit" className="action-btn">
              {loading ? "WAIT..." : isRegister ? "CREATE_ID" : "AUTHORIZE_"}
            </button>
            {!isRegister && (
              <button
                type="button"
                onClick={onGoogleAuth}
                className="action-btn"
                style={{
                  marginTop: "10px",
                  width: "100%",
                  borderColor: "#4285F4",
                  color: "#4285F4",
                }}
              >
                {loading ? "CONNECTING..." : "ACCESS_WITH_GOOGLE_"}
              </button>
            )}
          </form>
          <p
            onClick={onToggleRegister}
            style={{
              cursor: "pointer",
              textAlign: "center",
              marginTop: "20px",
              fontSize: "10px",
              color: "#475569",
            }}
          >
            {isRegister ? ">> RETURN TO LOGIN" : ">> CREATE NEW ACCOUNT"}
          </p>
        </div>
      </div>
    </div>
  );
}
