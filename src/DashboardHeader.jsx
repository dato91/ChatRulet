function NotificationDropdown({
  notifications,
  onClearNotifications,
  onOpenChatFromNotification,
}) {
  return (
    <div className="notif-dropdown">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderBottom: "1px solid var(--border-color)",
          paddingBottom: "5px",
          marginBottom: "10px",
        }}
      >
        <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>
          // CHANNELS
        </span>
        <button
          onClick={onClearNotifications}
          style={{
            background: "transparent",
            border: "none",
            color: "#ef4444",
            fontSize: "10px",
            cursor: "pointer",
          }}
        >
          [CLEAR_ALL]
        </button>
      </div>
      <div style={{ maxHeight: "200px", overflowY: "auto" }}>
        {notifications.length === 0 ? (
          <p
            style={{
              fontSize: "11px",
              color: "var(--text-muted)",
              textAlign: "center",
              padding: "10px 0",
            }}
          >
            NO NOTIFICATIONS
          </p>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              role={notification.type === "message" ? "button" : undefined}
              tabIndex={notification.type === "message" ? 0 : undefined}
              onClick={() => onOpenChatFromNotification(notification)}
              onKeyDown={(e) => {
                if (
                  notification.type === "message" &&
                  (e.key === "Enter" || e.key === " ")
                ) {
                  e.preventDefault();
                  onOpenChatFromNotification(notification);
                }
              }}
              style={{
                fontSize: "11px",
                padding: "6px 0",
                borderBottom: "1px solid #1e293b",
                cursor:
                  notification.type === "message" ? "pointer" : "default",
              }}
            >
              * <strong>{notification.sender}</strong> {notification.text}
              {notification.type === "message" && (
                <span
                  style={{
                    display: "block",
                    marginTop: "4px",
                    color: "var(--primary-color)",
                    fontSize: "10px",
                  }}
                >
                  OPEN_CHAT
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function DashboardHeader({
  currentDisplayName,
  currentInitial,
  isAdmin,
  profileBio,
  profilePhoto,
  profilePhotoFailed,
  currentTheme,
  notifications,
  showNotifDropdown,
  viewMode,
  showUploadForm,
  onOpenProfile,
  onProfilePhotoError,
  onThemeChange,
  onToggleNotifications,
  onClearNotifications,
  onOpenChatFromNotification,
  onToggleViewMode,
  onToggleUploadForm,
  onLogout,
}) {
  return (
    <header className="dashboard-header">
      <div className="agent-summary">
        <button
          type="button"
          className="header-avatar"
          aria-label="Open my profile"
          onClick={onOpenProfile}
        >
          {profilePhoto && !profilePhotoFailed ? (
            <img
              src={profilePhoto}
              alt={currentDisplayName}
              onError={onProfilePhotoError}
            />
          ) : (
            <span>{currentInitial}</span>
          )}
        </button>

        <div className="agent-info">
          <h1>
            USER: {currentDisplayName}
            {isAdmin && (
              <span
                style={{
                  color: "#ef4444",
                  fontSize: "10px",
                  marginLeft: "10px",
                }}
              >
                [ADMIN]
              </span>
            )}
          </h1>
          <p
            style={{
              fontSize: "10px",
              color: "var(--primary-color)",
              marginTop: "5px",
              letterSpacing: "1px",
            }}
          >
            STATUS: {profileBio || "ONLINE"}
          </p>
        </div>
      </div>

      <div className="header-buttons">
        <select
          value={currentTheme}
          onChange={(e) => onThemeChange(e.target.value)}
          className="theme-select"
        >
          <option value="NEON_CYAN">CYAN_NEON</option>
          <option value="GOLDEN_DARK">GOLDEN_DARK</option>
          <option value="CYBER_GREEN">CYBER_GREEN</option>
        </select>

        <button
          onClick={onToggleNotifications}
          className="notif-btn"
          style={{ position: "relative" }}
        >
          NOTIF
          {notifications.length > 0 && (
            <span className="notif-badge">{notifications.length}</span>
          )}
        </button>

        {showNotifDropdown && (
          <NotificationDropdown
            notifications={notifications}
            onClearNotifications={onClearNotifications}
            onOpenChatFromNotification={onOpenChatFromNotification}
          />
        )}

        <button
          onClick={onToggleViewMode}
          className="add-project-btn"
          style={{
            borderColor: "var(--profile-btn-color)",
            color: "var(--profile-btn-color)",
          }}
        >
          {viewMode === "DASHBOARD" ? "MY_PROFILE" : "DASHBOARD"}
        </button>
        {viewMode === "DASHBOARD" && (
          <button onClick={onToggleUploadForm} className="add-project-btn">
            {showUploadForm ? "CLOSE_FILE" : "ADD NEW PROJECT"}
          </button>
        )}
        <button onClick={onLogout} className="logout-btn">
          LOGOUT
        </button>
      </div>
    </header>
  );
}
