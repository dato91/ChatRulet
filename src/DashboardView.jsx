import { ProjectCard } from "./ProjectCard";
import { ProjectUploadForm } from "./ProjectUploadForm";

const FILTERS = ["ALL", "FRONTEND", "BACKEND", "FULLSTACK", "CYBER_SECURITY"];
const SORT_MODES = ["NEWEST", "LIKES", "VIEWS"];

export function DashboardView({
  user,
  isAdmin,
  searchQuery,
  activeFilter,
  sortBy,
  showUploadForm,
  imageUploading,
  newTitle,
  newDesc,
  newTag,
  newLink,
  newImage,
  filteredAndSortedProjects,
  allProfiles,
  commentInputs,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onUploadProject,
  onTitleChange,
  onDescChange,
  onTagChange,
  onLinkChange,
  onImageFile,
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
  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="// SEARCH_PROJECTS_BY_TITLE_DESC_AUTHOR"
          className="form-input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{
            borderColor: searchQuery ? "var(--primary-color)" : "#1e293b",
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
          flexWrap: "wrap",
          gap: "15px",
        }}
      >
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => onFilterChange(filter)}
              className="project-tag"
              style={{
                cursor: "pointer",
                background:
                  activeFilter === filter
                    ? "var(--primary-color)"
                    : "rgba(6, 182, 212, 0.1)",
                color:
                  activeFilter === filter
                    ? "#020617"
                    : "var(--primary-color)",
                fontWeight: activeFilter === filter ? "bold" : "normal",
                border: "none",
              }}
            >
              [{filter === "FULLSTACK" ? "DAILY" : filter}]
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            gap: "8px",
            background: "#0f172a",
            padding: "4px",
            borderRadius: "6px",
            border: "1px solid #1e293b",
          }}
        >
          {SORT_MODES.map((mode) => (
            <button
              key={mode}
              onClick={() => onSortChange(mode)}
              style={{
                background:
                  sortBy === mode ? "var(--primary-color)" : "transparent",
                color: sortBy === mode ? "#020617" : "var(--text-muted)",
                border: "none",
                padding: "4px 8px",
                fontSize: "10px",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {showUploadForm && (
        <ProjectUploadForm
          imageUploading={imageUploading}
          newTitle={newTitle}
          newDesc={newDesc}
          newTag={newTag}
          newLink={newLink}
          newImage={newImage}
          onSubmit={onUploadProject}
          onTitleChange={onTitleChange}
          onDescChange={onDescChange}
          onTagChange={onTagChange}
          onLinkChange={onLinkChange}
          onImageFile={onImageFile}
        />
      )}

      <div className="projects-grid">
        {filteredAndSortedProjects.length === 0 ? (
          <p className="no-projects">NO PROJECTS MATCHING YOUR CRITERIA</p>
        ) : (
          filteredAndSortedProjects.map((project) => {
            const resolvedAuthor =
              allProfiles[project.userId]?.name ||
              project.authorName ||
              project.userEmail?.split("@")[0];

            return (
              <ProjectCard
                key={project.id}
                project={project}
                user={user}
                isAdmin={isAdmin}
                resolvedAuthor={resolvedAuthor}
                commentValue={commentInputs[project.id] || ""}
                onDeleteProject={onDeleteProject}
                onViewProject={onViewProject}
                onLikeProject={onLikeProject}
                onOpenProfile={onOpenProfile}
                onMessage={onMessage}
                onBanUser={onBanUser}
                onAddComment={onAddComment}
                onCommentChange={onCommentChange}
                onDeleteComment={onDeleteComment}
              />
            );
          })
        )}
      </div>
    </>
  );
}
