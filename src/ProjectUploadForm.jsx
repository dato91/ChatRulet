export function ProjectUploadForm({
  imageUploading,
  newTitle,
  newDesc,
  newTag,
  newLink,
  newImage,
  onSubmit,
  onTitleChange,
  onDescChange,
  onTagChange,
  onLinkChange,
  onImageFile,
}) {
  return (
    <div
      className="upload-section"
      style={{
        background: "var(--bg-card)",
        padding: "20px",
        borderRadius: "8px",
        border: "1px solid var(--border-color)",
        marginBottom: "25px",
      }}
    >
      <form onSubmit={onSubmit}>
        <input
          type="text"
          required
          placeholder="TITLE"
          className="form-input"
          value={newTitle}
          onChange={(e) => onTitleChange(e.target.value)}
        />
        <textarea
          required
          placeholder="DESC"
          className="form-textarea"
          value={newDesc}
          onChange={(e) => onDescChange(e.target.value)}
        ></textarea>
        <input
          type="url"
          placeholder="PROJECT LIVE LINK (OPTIONAL) - https://..."
          className="form-input"
          value={newLink}
          onChange={(e) => onLinkChange(e.target.value)}
        />
        <select
          className="form-input"
          value={newTag}
          onChange={(e) => onTagChange(e.target.value)}
          style={{
            background: "#070d1e",
            color: "var(--primary-color)",
          }}
        >
          <option value="FRONTEND">FRONTEND</option>
          <option value="BACKEND">BACKEND</option>
          <option value="FULLSTACK">FULLSTACK</option>
          <option value="CYBER_SECURITY">CYBER_SECURITY</option>
        </select>

        <label
          className="action-btn"
          style={{
            display: "inline-block",
            textAlign: "center",
            marginBottom: "15px",
            cursor: imageUploading ? "not-allowed" : "pointer",
            width: "100%",
            opacity: imageUploading ? 0.6 : 1,
          }}
        >
          {imageUploading
            ? "UPLOADING..."
            : newImage
              ? "IMAGE_READY"
              : "// UPLOAD_IMAGE (OPTIONAL) - MAX 500KB"}
          <input
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={onImageFile}
            disabled={imageUploading}
          />
        </label>

        <button
          type="submit"
          className="save-btn"
          disabled={imageUploading}
          style={{
            width: "100%",
            background: "var(--primary-color)",
            color: "#020617",
            opacity: imageUploading ? 0.6 : 1,
            cursor: imageUploading ? "not-allowed" : "pointer",
          }}
        >
          UPLOAD
        </button>
      </form>
    </div>
  );
}
