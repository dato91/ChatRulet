import { useEffect, useState } from "react";
import { getInitial, uploadProfilePhoto } from "./profileService";
import { showToast } from "./Toast";

export function ProfilePhotoUploader({
  user,
  profileName,
  profileBio,
  profilePhoto,
  uploading,
  setUploading,
  onPhotoReady,
  disabled,
}) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState("");
  const fallbackName = user?.email?.split("@")[0] || "USER";
  const visiblePhoto = previewPhoto || profilePhoto;

  useEffect(() => {
    setPhotoFailed(false);
  }, [profilePhoto]);

  useEffect(() => {
    return () => {
      if (previewPhoto) URL.revokeObjectURL(previewPhoto);
    };
  }, [previewPhoto]);

  const handlePhotoFile = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) {
      showToast("PLEASE_SELECT_IMAGE_FILE", "error");
      if (e?.target) e.target.value = "";
      return;
    }

    try {
      if (setUploading) setUploading(true);
      setPhotoFailed(false);
      const localPreview = URL.createObjectURL(file);
      setPreviewPhoto((currentPreview) => {
        if (currentPreview) URL.revokeObjectURL(currentPreview);
        return localPreview;
      });
      showToast("PROFILE_PHOTO_UPLOADING...", "info");

      const profileData = await uploadProfilePhoto(user, file, {
        name: (profileName || "").trim() || fallbackName,
        bio: (profileBio || "").trim() || "ONLINE",
      });

      if (typeof onPhotoReady === "function")
        onPhotoReady(profileData.photoURL, profileData);
      setPreviewPhoto((currentPreview) => {
        if (currentPreview) URL.revokeObjectURL(currentPreview);
        return "";
      });
      showToast("PROFILE_PHOTO_READY", "success");
    } catch (error) {
      console.error("Profile photo upload error:", error);
      setPreviewPhoto((currentPreview) => {
        if (currentPreview) URL.revokeObjectURL(currentPreview);
        return "";
      });
      showToast(
        "PROFILE_PHOTO_UPLOAD_ERROR: " + (error?.message || error),
        "error",
      );
    } finally {
      if (setUploading) setUploading(false);
      if (e?.target) e.target.value = "";
    }
  };

  return (
    <div className="profile-photo-panel">
      <div className="profile-avatar-preview">
        {visiblePhoto && !photoFailed ? (
          <img
            src={visiblePhoto}
            alt={profileName || "Profile"}
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span>{getInitial(profileName, user?.email)}</span>
        )}
      </div>
      <div className="profile-photo-actions">
        <span>// PROFILE_PHOTO</span>
        <label
          className="action-btn profile-photo-upload"
          aria-disabled={uploading || disabled ? "true" : "false"}
          onClick={(event) => {
            if (uploading || disabled) event.preventDefault();
          }}
        >
          {uploading
            ? "UPLOADING..."
            : profilePhoto
              ? "CHANGE_PHOTO"
              : "ADD_PHOTO"}
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoFile}
            disabled={uploading || disabled}
          />
        </label>
      </div>
    </div>
  );
}
