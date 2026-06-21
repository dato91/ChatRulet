import { ProfilePhotoUploader } from "./ProfilePhotoUploader";

export function ProfileView({
  user,
  profileName,
  profileBio,
  profilePhoto,
  profilePhotoUploading,
  setProfilePhotoUploading,
  onPhotoReady,
  onProfileSubmit,
  onProfileNameChange,
  onProfileBioChange,
  myProjects,
  totalLikesReceived,
  onDeleteProject,
  children,
}) {
  return (
    <div
      className="profile-section"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--primary-color)",
        padding: "30px",
        borderRadius: "12px",
        marginTop: "20px",
      }}
    >
      <h2 style={{ color: "var(--primary-color)", marginBottom: "20px" }}>
        // USER_PROFILE_CHANNELS
      </h2>

      <ProfilePhotoUploader
        user={user}
        profileName={profileName}
        profileBio={profileBio}
        profilePhoto={profilePhoto}
        uploading={profilePhotoUploading}
        setUploading={setProfilePhotoUploading}
        onPhotoReady={onPhotoReady}
      />

      <div style={{ display: "flex", gap: "20px", marginBottom: "30px" }}>
        <div
          style={{
            flex: 1,
            background: "#020617",
            padding: "15px",
            borderRadius: "6px",
            borderLeft: "3px solid #10b981",
          }}
        >
          <span
            style={{
              fontSize: "11px",
              color: "#64748b",
              display: "block",
            }}
          >
            UPLOADED_UNITS
          </span>
          <strong style={{ fontSize: "20px", color: "#10b981" }}>
            {myProjects.length}
          </strong>
        </div>
        <div
          style={{
            flex: 1,
            background: "#020617",
            padding: "15px",
            borderRadius: "6px",
            borderLeft: "3px solid #ef4444",
          }}
        >
          <span
            style={{
              fontSize: "11px",
              color: "#64748b",
              display: "block",
            }}
          >
            TOTAL_LIKES_ACCUMULATED
          </span>
          <strong style={{ fontSize: "20px", color: "#ef4444" }}>
            {totalLikesReceived}
          </strong>
        </div>
      </div>

      <form
        onSubmit={onProfileSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
        }}
      >
        <div>
          <label
            style={{
              fontSize: "11px",
              color: "var(--primary-color)",
              display: "block",
              marginBottom: "5px",
            }}
          >
            CODENAME (DISPLAY NAME)
          </label>
          <input
            type="text"
            required
            className="form-input"
            value={profileName}
            onChange={(e) => onProfileNameChange(e.target.value)}
          />
        </div>
        <div>
          <label
            style={{
              fontSize: "11px",
              color: "var(--primary-color)",
              display: "block",
              marginBottom: "5px",
            }}
          >
            BIO / STATUS_MESSAGE
          </label>
          <textarea
            className="form-textarea"
            value={profileBio}
            onChange={(e) => onProfileBioChange(e.target.value)}
          ></textarea>
        </div>
        <button
          type="submit"
          className="save-btn"
          style={{
            background: "var(--primary-color)",
            color: "#020617",
            fontWeight: "bold",
          }}
        >
          SYNC_PROFILE_TO_CLOUD_
        </button>
      </form>

      {children}

      <h3
        style={{
          color: "var(--primary-color)",
          marginTop: "40px",
          marginBottom: "20px",
          fontSize: "14px",
        }}
      >
        // MY_UPLOADED_PROJECTS
      </h3>
      <div className="projects-grid">
        {myProjects.length === 0 ? (
          <p className="no-projects">NO PROJECTS FOUND</p>
        ) : (
          myProjects.map((work) => (
            <div
              key={work.id}
              className="project-card"
              style={{ borderColor: "var(--primary-color)" }}
            >
              <button
                onClick={() => onDeleteProject(work.id)}
                className="delete-card-btn"
              >
                [X]
              </button>
              <h3>{work.title}</h3>
              <p>{work.desc}</p>
              <span className="project-tag">
                {work.tag === "FULLSTACK" ? "DAILY" : work.tag}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
