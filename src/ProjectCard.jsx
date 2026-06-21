export function ProjectCard({
  project,
  user,
  isAdmin,
  resolvedAuthor,
  commentValue,
  onDeleteProject,
  onViewProject,
  onLikeProject,
  onOpenProfile,
  onMessage,
  onBanUser,
  onAddComment,
  onCommentChange,
  onDeleteComment,
}) {
  const likedByCurrentUser = project.likes?.includes(user.email);
  const canManageProject = project.userEmail === user.email || isAdmin;

  return (
    <div className="project-card">
      {canManageProject && (
        <button
          onClick={() => onDeleteProject(project.id)}
          className="delete-card-btn"
        >
          [X]
        </button>
      )}
      {project.image && (
        <div className="project-img-container">
          <img src={project.image} alt={project.title} className="project-img" />
        </div>
      )}
      <h3>{project.title}</h3>
      <p>{project.desc}</p>
      {project.link && (
        <a
          href={project.link}
          target="_blank"
          rel="noreferrer"
          onClick={() => onViewProject(project)}
          className="action-btn"
          style={{
            textDecoration: "none",
            textAlign: "center",
            display: "block",
            fontSize: "11px",
            padding: "8px",
            marginBottom: "15px",
          }}
        >
          VIEW PROJECT
        </a>
      )}

      <div
        className="card-footer"
        style={{
          borderBottom: "1px dashed #1e293b",
          paddingBottom: "10px",
          marginBottom: "10px",
        }}
      >
        <span className="project-tag">
          {project.tag === "FULLSTACK" ? "DAILY" : project.tag}
        </span>
        <button
          onClick={() => onLikeProject(project)}
          style={{
            background: "transparent",
            border: "none",
            color: likedByCurrentUser ? "#ef4444" : "#64748b",
            cursor: "pointer",
            fontSize: "12px",
          }}
        >
          {likedByCurrentUser ? "LIKED" : "LIKE"} [{project.likes?.length || 0}]
        </button>
        <span style={{ fontSize: "11px", color: "#64748b" }}>
          VIEWS [{project.views || 0}]
        </span>
        <span
          className="project-author"
          style={{
            float: "right",
            fontSize: "11px",
            color: "var(--primary-color)",
          }}
        >
          BY:{" "}
          <button
            type="button"
            onClick={() =>
              onOpenProfile({
                userId: project.userId,
                userEmail: project.userEmail,
                name: resolvedAuthor,
              })
            }
            className="inline-profile-btn"
          >
            {resolvedAuthor}
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenProfile({
                userId: project.userId,
                userEmail: project.userEmail,
                name: resolvedAuthor,
              })
            }
            className="inline-action-btn"
          >
            [PROFILE]
          </button>
          {project.userEmail !== user.email && (
            <button
              onClick={() =>
                onMessage({
                  userId: project.userId,
                  userEmail: project.userEmail,
                  name: resolvedAuthor,
                })
              }
              style={{
                background: "transparent",
                border: "none",
                color: "#eab308",
                cursor: "pointer",
                fontSize: "10px",
                marginLeft: "5px",
              }}
            >
              [MESSAGE]
            </button>
          )}
          {isAdmin && project.userEmail !== user.email && (
            <button
              onClick={() => onBanUser(project.userEmail)}
              style={{
                background: "transparent",
                border: "none",
                color: "#ef4444",
                cursor: "pointer",
                fontSize: "10px",
                marginLeft: "5px",
              }}
            >
              [BAN]
            </button>
          )}
        </span>
      </div>

      <div className="comments-section" style={{ marginTop: "10px" }}>
        <div
          className="comments-list"
          style={{
            maxHeight: "120px",
            overflowY: "auto",
            marginBottom: "10px",
          }}
        >
          {(project.comments || []).map((comment) => (
            <div
              key={comment.id}
              style={{
                fontSize: "11px",
                background: "#030712",
                padding: "5px 8px",
                borderRadius: "4px",
                marginBottom: "5px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>
                <strong style={{ color: "var(--primary-color)" }}>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenProfile({
                        userId: comment.userId,
                        userEmail: comment.email,
                        name: comment.author,
                      })
                    }
                    className="inline-profile-btn"
                  >
                    {comment.author}
                  </button>
                  :
                </strong>{" "}
                {comment.text}
              </span>
              {(comment.email === user.email || isAdmin) && (
                <button
                  onClick={() => onDeleteComment(project, comment.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                    fontSize: "9px",
                  }}
                >
                  x
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={(e) => onAddComment(e, project)} style={{ display: "flex", gap: "5px" }}>
          <input
            type="text"
            placeholder="Write a comment..."
            className="form-input"
            style={{
              padding: "5px",
              fontSize: "11px",
              margin: 0,
            }}
            value={commentValue}
            onChange={(e) => onCommentChange(project.id, e.target.value)}
          />
          <button
            type="submit"
            className="save-btn"
            style={{
              padding: "5px 10px",
              fontSize: "11px",
              whiteSpace: "nowrap",
            }}
          >
            SEND
          </button>
        </form>
      </div>
    </div>
  );
}
