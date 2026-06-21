import { updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import imageCompression from "browser-image-compression";
import { db } from "./firebase";

export const getFallbackName = (email = "") => email?.split("@")[0] || "USER";

export const getInitial = (name = "", email = "") =>
  (name || email || "U").trim().charAt(0).toUpperCase();

const normalizeProfile = (user, profile = {}) => {
  const fallbackName = user?.displayName || getFallbackName(user?.email);
  const name = (profile.name || fallbackName).trim() || fallbackName;
  const bio = (profile.bio || "ONLINE").trim() || "ONLINE";

  return {
    name,
    bio,
    email: profile.email || user?.email || "",
    photoURL: profile.photoURL || "",
    updatedAt: Date.now(),
  };
};

// ახალი ფუნქცია - Cloudinary-ზე ატვირთვა
const uploadImageToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "ciber-portal-upload");
  formData.append("cloud_name", "dfpt2wmlv");

  const response = await fetch(
    "https://api.cloudinary.com/v1_1/dfpt2wmlv/image/upload",
    {
      method: "POST",
      body: formData,
    },
  );

  const data = await response.json();
  if (!data.secure_url) throw new Error("CLOUDINARY_UPLOAD_FAILED");
  return data.secure_url;
};

export async function fetchOrCreateUserProfile(user) {
  if (!user?.uid) return null;

  const docRef = doc(db, "profiles", user.uid);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    const profileData = normalizeProfile(user, {
      photoURL: user.photoURL || "",
    });
    await setDoc(docRef, profileData);
    return profileData;
  }

  const savedProfile = docSnap.data();
  const profileData = normalizeProfile(user, {
    ...savedProfile,
    photoURL: savedProfile.photoURL || user.photoURL || "",
  });

  const missingProfileFields = {};
  if (!savedProfile.name) missingProfileFields.name = profileData.name;
  if (!savedProfile.bio) missingProfileFields.bio = profileData.bio;
  if (!savedProfile.email && user.email)
    missingProfileFields.email = user.email;
  if (!savedProfile.photoURL && user.photoURL) {
    missingProfileFields.photoURL = user.photoURL;
  }

  if (Object.keys(missingProfileFields).length > 0) {
    await setDoc(
      docRef,
      {
        ...missingProfileFields,
        updatedAt: Date.now(),
      },
      { merge: true },
    );
  }

  return {
    ...savedProfile,
    ...missingProfileFields,
    name: profileData.name,
    bio: profileData.bio,
    email: profileData.email,
    photoURL: profileData.photoURL,
  };
}

export async function saveUserProfile(user, profile) {
  if (!user?.uid) throw new Error("USER_NOT_LOGGED_IN");

  const profileData = normalizeProfile(user, profile);
  await setDoc(doc(db, "profiles", user.uid), profileData, { merge: true });

  const nextAuthProfile = {
    displayName: profileData.name,
    photoURL: profileData.photoURL || null,
  };

  if (
    user.displayName !== nextAuthProfile.displayName ||
    user.photoURL !== nextAuthProfile.photoURL
  ) {
    try {
      await updateProfile(user, nextAuthProfile);
    } catch (error) {
      console.warn("Auth profile update failed:", error);
    }
  }

  return profileData;
}

export async function uploadProfilePhoto(user, file, profile) {
  if (!user?.uid) throw new Error("USER_NOT_LOGGED_IN");
  if (!file?.type?.startsWith("image/")) {
    throw new Error("PLEASE_SELECT_IMAGE_FILE");
  }

  // სურათის კომპრესია
  const compressedFile = await imageCompression(file, {
    maxSizeMB: 0.4,
    maxWidthOrHeight: 800,
    useWebWorker: true,
    fileType: "image/jpeg",
  });

  // Cloudinary-ზე ატვირთვა (Firebase Storage-ის მაგივრად)
  const downloadURL = await uploadImageToCloudinary(compressedFile);

  return saveUserProfile(user, {
    ...profile,
    photoURL: downloadURL,
  });
}
