import { useEffect, useState } from "react";
import { getInitial } from "./profileService";

export function UserProfileModal({ profile, projects = [], onClose }) {
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [profile?.photoURL]);

  if (!profile) return null;

  const displayName = profile.name || profile.email?.split("@")[0] || "USER";
  const uploadedCount = projects.length;
  const totalLikes = projects.reduce(
    (sum, project) => sum + (project.likes?.length || 0),
    0,
  );
  const totalViews = projects.reduce(
    (sum, project) => sum + (project.views || 0),
    0,
  );

  return (
    <div className="user-profile-overlay" onClick={onClose}>
      <section
        className="user-profile-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="user-profile-header">
          <div className="modal-profile-avatar">
            {profile.photoURL && !photoFailed ? (
              <img
                src={profile.photoURL}
                alt={displayName}
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <span>{getInitial(displayName, profile.email)}</span>
            )}
          </div>
          <div>
            <span className="user-profile-label">// USER_PROFILE</span>
            <h2>{displayName}</h2>
            <p>{profile.email}</p>
          </div>
          <button type="button" onClick={onClose} className="profile-close-btn">
            [X]
          </button>
        </header>

        <p className="user-profile-bio">{profile.bio || "ONLINE"}</p>

        <div className="user-profile-stats">
          <div>
            <span>PROJECTS</span>
            <strong>{uploadedCount}</strong>
          </div>
          <div>
            <span>LIKES</span>
            <strong>{totalLikes}</strong>
          </div>
          <div>
            <span>VIEWS</span>
            <strong>{totalViews}</strong>
          </div>
        </div>

        <div className="user-profile-projects">
          <h3>// PUBLIC_ARCHIVE</h3>
          {projects.length === 0 ? (
            <p className="profile-empty">NO PUBLIC PROJECTS_</p>
          ) : (
            projects.slice(0, 4).map((project) => (
              <article key={project.id} className="profile-project-row">
                <div>
                  <strong>{project.title}</strong>
                  <span>{project.tag === "FULLSTACK" ? "DAILY" : project.tag}</span>
                </div>
                <span>{project.likes?.length || 0} likes</span>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}