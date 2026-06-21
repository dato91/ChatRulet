import { useState, useEffect } from "react";
import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where,
  setDoc,
  getDoc,
  onSnapshot,
} from "firebase/firestore";
import imageCompression from "browser-image-compression";
import { ProfilePhotoUploader } from "./ProfilePhotoUploader";
import { ProfileView } from "./ProfileView";
import { UserProfileModal } from "./UserProfileModal";
import { showConfirm } from "./ConfirmModal";
import "./App.css";

const getGoogleAuthErrorMessage = (error) => {
  const code = error?.code || "";
  if (code === "auth/operation-not-allowed") {
    return "GOOGLE_PROVIDER_DISABLED: Firebase Console > Authentication > Sign-in method > Google უნდა ჩართო.";
  }
  if (code === "auth/unauthorized-domain") {
    if (window.location.hostname === "127.0.0.1") {
      return "UNAUTHORIZED_DOMAIN: გახსენი საიტი http://localhost:5173-ზე, არა 127.0.0.1-ზე.";
    }
    return `UNAUTHORIZED_DOMAIN: Firebase Authorized domains-ში დაამატე ${window.location.hostname}.`;
  }
  if (code === "auth/popup-blocked") {
    return "POPUP_BLOCKED: browser-მა Google popup დაბლოკა. redirect login გაეშვება.";
  }
  if (code === "auth/popup-closed-by-user") {
    return "GOOGLE_POPUP_CLOSED: Google login ფანჯარა დაიხურა ავტორიზაციამდე.";
  }
  if (code === "auth/account-exists-with-different-credential") {
    return "ACCOUNT_EXISTS: ეს email უკვე სხვა login მეთოდით არის რეგისტრირებული.";
  }
  return "GOOGLE_ERROR: " + (error?.message || "Unknown authentication error");
};

const getPasswordChangeErrorMessage = (error) => {
  const code = error?.code || "";
  if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
    return "ძველი პაროლი არასწორია.";
  }
  if (code === "auth/weak-password") {
    return "ახალი პაროლი ძალიან მარტივია (მინიმუმ 6 სიმბოლო).";
  }
  if (code === "auth/requires-recent-login") {
    return "გთხოვთ თავიდან გაიაროთ ავტორიზაცია და სცადოთ ისევ.";
  }
  return "შეცდომა პაროლის შეცვლისას: " + (error?.message || "Unknown error");
};

const redirectLocalFirebaseHost = () => {
  if (window.location.hostname !== "127.0.0.1") return;
  const nextUrl = new URL(window.location.href);
  nextUrl.hostname = "localhost";
  window.location.replace(nextUrl.toString());
};

function App() {
  const [user, setUser] = useState(null);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  const [projects, setProjects] = useState([]);
  const [bannedList, setBannedList] = useState([]);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("NEWEST");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadForm, setShowUploadForm] = useState(false);

  const [currentTheme, setCurrentTheme] = useState(
    localStorage.getItem("cyber-theme") || "NEON_CYAN",
  );

  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const [viewMode, setViewMode] = useState("DASHBOARD");
  const [profileName, setProfileName] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [profilePhotoUploading, setProfilePhotoUploading] = useState(false);
  const [allProfiles, setAllProfiles] = useState({});

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newTag, setNewTag] = useState("FRONTEND");
  const [newLink, setNewLink] = useState("");
  const [newImage, setNewImage] = useState("");

  const [commentInputs, setCommentInputs] = useState({});

  const [viewedProfile, setViewedProfile] = useState(null);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [passwordMsg, setPasswordMsg] = useState({ text: "", type: "" });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const isAdmin = user?.email === "kakuliadavit00@gmail.com";

  useEffect(() => {
    redirectLocalFirebaseHost();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem("cyber-theme", currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    let ignore = false;
    getRedirectResult(auth)
      .then((result) => {
        if (!ignore && result?.user) {
          setMsg({ text: "GOOGLE_AUTH_SUCCESS", type: "success" });
        }
      })
      .catch((error) => {
        if (!ignore) {
          setMsg({ text: getGoogleAuthErrorMessage(error), type: "error" });
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let notifUnsubscribe = null;
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchProjects();
        fetchBannedUsers();
        fetchUserProfile(currentUser.uid, currentUser.email);
        fetchAllProfiles();
        if (notifUnsubscribe) notifUnsubscribe();
        notifUnsubscribe = listenToNotifications(currentUser.email);
      } else {
        if (notifUnsubscribe) {
          notifUnsubscribe();
          notifUnsubscribe = null;
        }
        setNotifications([]);
      }
    });
    return () => {
      unsubscribeAuth();
      if (notifUnsubscribe) notifUnsubscribe();
    };
  }, []);

  const listenToNotifications = (userEmail) => {
    const q = query(
      collection(db, "notifications"),
      where("targetEmail", "==", userEmail),
    );
    return onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setNotifications(notifs.sort((a, b) => b.createdAt - a.createdAt));
    });
  };

  const sendNotification = async (targetEmail, text, extraData = {}) => {
    if (!user?.email || !targetEmail || targetEmail === user.email) return;
    try {
      await addDoc(collection(db, "notifications"), {
        targetEmail,
        text,
        sender: profileName || user.email.split("@")[0],
        senderEmail: user.email,
        senderUserId: user.uid,
        read: false,
        createdAt: Date.now(),
        ...extraData,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const clearNotifications = async () => {
    for (let notif of notifications) {
      await deleteDoc(doc(db, "notifications", notif.id));
    }
    setShowNotifDropdown(false);
  };

  const fetchUserProfile = async (uid, userEmail) => {
    try {
      const docRef = doc(db, "profiles", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfileName(docSnap.data().name || "");
        setProfileBio(docSnap.data().bio || "");
        setProfilePhoto(docSnap.data().photoURL || "");
      } else {
        const defaultName = userEmail.split("@")[0];
        await setDoc(docRef, {
          name: defaultName,
          bio: "SYSTEM_AGENT",
          email: userEmail,
          userId: uid,
          photoURL: "",
        });
        setProfileName(defaultName);
        setProfileBio("SYSTEM_AGENT");
        setProfilePhoto("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAllProfiles = async () => {
    try {
      const snapshot = await getDocs(collection(db, "profiles"));
      const map = {};
      snapshot.docs.forEach((d) => {
        map[d.id] = d.data();
      });
      setAllProfiles(map);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const docRef = doc(db, "profiles", user.uid);
      await setDoc(
        docRef,
        {
          name: profileName.trim() || user.email.split("@")[0],
          bio: profileBio.trim() || "ONLINE",
          email: user.email,
          userId: user.uid,
          photoURL: profilePhoto || "",
        },
        { merge: true },
      );
      alert("PROFILE_DATA_SYNCED_SUCCESSFULLY");
      fetchAllProfiles();
      fetchProjects();
    } catch (e) {
      alert("Error updating profile");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ text: "", type: "" });

    if (newPassword.length < 6) {
      setPasswordMsg({
        text: "ახალი პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო.",
        type: "error",
      });
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setPasswordMsg({ text: "ახალი პაროლები არ ემთხვევა.", type: "error" });
      return;
    }

    setPasswordLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setPasswordMsg({ text: "პაროლი წარმატებით შეიცვალა.", type: "success" });
      setOldPassword("");
      setNewPassword("");
      setNewPasswordConfirm("");
      setTimeout(() => {
        setShowPasswordForm(false);
        setPasswordMsg({ text: "", type: "" });
      }, 1500);
    } catch (error) {
      setPasswordMsg({
        text: getPasswordChangeErrorMessage(error),
        type: "error",
      });
    }
    setPasswordLoading(false);
  };

  const fetchBannedUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, "bannedUsers"));
      const bannedEmails = snapshot.docs.map((d) => d.data().email);
      setBannedList(bannedEmails);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchProjects = async () => {
    try {
      const q = query(collection(db, "projects"));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((d) => ({
        id: d.id,
        likes: [],
        comments: [],
        views: 0,
        ...d.data(),
      }));
      setProjects(data);
    } catch (e) {
      console.error("Error fetching projects: ", e);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ text: "", type: "" });
    try {
      if (isRegister) {
        if (password !== confirmPassword) throw new Error("PASSKEYS MISMATCH");
        await createUserWithEmailAndPassword(auth, email, password);
        setMsg({ text: "CORE_ID CREATED. LOGIN NOW.", type: "success" });
        setIsRegister(false);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error) {
      setMsg({ text: "ERROR: " + error.message, type: "error" });
    }
    setLoading(false);
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setMsg({ text: "", type: "" });
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      const message = getGoogleAuthErrorMessage(error);
      setMsg({ text: message, type: "error" });
      if (error?.code === "auth/popup-blocked") {
        await signInWithRedirect(auth, provider);
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUploadProject = async (e) => {
    e.preventDefault();
    if (bannedList.includes(user.email)) {
      alert("ACCESS DENIED: YOUR CORE_ID IS BANNED BY THE ARCHITECT.");
      return;
    }
    const newProject = {
      title: newTitle || "UNTITLED_PROJECT",
      desc: newDesc || "NO_DESCRIPTION",
      tag: newTag,
      link: newLink || "",
      image: newImage || "",
      likes: [],
      comments: [],
      views: 0,
      userEmail: user.email,
      userId: user.uid,
      authorName: profileName || user.email.split("@")[0],
      createdAt: { seconds: Math.floor(Date.now() / 1000) },
    };
    try {
      await addDoc(collection(db, "projects"), newProject);
      fetchProjects();
      setNewTitle("");
      setNewDesc("");
      setNewImage("");
      setNewLink("");
      setNewTag("FRONTEND");
      setShowUploadForm(false);
    } catch (e) {
      console.error(e);
      alert("Error saving project: " + e.message);
    }
  };

  const handleDeleteProject = async (projectId) => {
    const confirmed = await showConfirm("გსურთ ამ ნამუშევრის წაშლა?");
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, "projects", projectId));
      fetchProjects();
    } catch (e) {
      alert("Error deleting");
    }
  };

  const handleLikeProject = async (project) => {
    const projectRef = doc(db, "projects", project.id);
    let updatedLikes = [...(project.likes || [])];
    const isLiking = !updatedLikes.includes(user.email);
    if (isLiking) {
      updatedLikes.push(user.email);
    } else {
      updatedLikes = updatedLikes.filter((e) => e !== user.email);
    }
    try {
      await updateDoc(projectRef, { likes: updatedLikes });
      if (isLiking) {
        sendNotification(
          project.userEmail,
          `liked your project "${project.title}" ❤️`,
        );
      }
      fetchProjects();
    } catch (e) {
      console.error(e);
    }
  };

  const handleViewProject = async (project) => {
    const projectRef = doc(db, "projects", project.id);
    const currentViews = project.views || 0;
    try {
      await updateDoc(projectRef, { views: currentViews + 1 });
      fetchProjects();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddCommentReal = async (e, project) => {
    e.preventDefault();
    const commentText = commentInputs[project.id];
    if (!commentText || !commentText.trim()) return;
    const projectRef = doc(db, "projects", project.id);
    const updatedComments = [...(project.comments || [])];
    updatedComments.push({
      id: Date.now().toString(),
      text: commentText,
      author: profileName || user.email.split("@")[0],
      email: user.email,
    });
    try {
      await updateDoc(projectRef, { comments: updatedComments });
      sendNotification(
        project.userEmail,
        `commented on "${project.title}": "${commentText.substring(0, 20)}..." 💬`,
      );
      setCommentInputs({ ...commentInputs, [project.id]: "" });
      fetchProjects();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteComment = async (project, commentId) => {
    const confirmed = await showConfirm("წაიშალოს კომენტარი?");
    if (!confirmed) return;
    const projectRef = doc(db, "projects", project.id);
    const updatedComments = project.comments.filter((c) => c.id !== commentId);
    try {
      await updateDoc(projectRef, { comments: updatedComments });
      fetchProjects();
    } catch (e) {
      console.error(e);
    }
  };

  const handleBanUser = async (targetEmail) => {
    if (targetEmail === "kakuliadavit00@gmail.com") return;
    const confirmed = await showConfirm(
      `ნამდვილად გსურთ აგენტის ბლოკირება: ${targetEmail}?`,
    );
    if (!confirmed) return;
    try {
      await addDoc(collection(db, "bannedUsers"), { email: targetEmail });
      const snapshot = await getDocs(
        query(
          collection(db, "projects"),
          where("userEmail", "==", targetEmail),
        ),
      );
      for (let projectDoc of snapshot.docs) {
        await deleteDoc(doc(db, "projects", projectDoc.id));
      }
      alert("AGENT TERMINATED AND PURGED FROM THE MATRIX.");
      fetchBannedUsers();
      fetchProjects();
    } catch (e) {
      console.error(e);
    }
  };

  const handleImageFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const options = {
      maxSizeMB: 0.4,
      maxWidthOrHeight: 800,
      useWebWorker: true,
      fileType: "image/jpeg",
    };
    try {
      const compressedFile = await imageCompression(file, options);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImage(reader.result);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error("კომპრესიის შეცდომა:", error);
      alert("ფოტოს დამუშავება ვერ მოხერხდა. სცადეთ სხვა ფოტო.");
    }
  };

  const openUserProfile = (resolvedUserId, work, resolvedAuthor) => {
    const baseProfile = (resolvedUserId && allProfiles[resolvedUserId]) || {};
    setViewedProfile({
      userId: resolvedUserId,
      name: baseProfile.name || resolvedAuthor,
      bio: baseProfile.bio,
      email: baseProfile.email || work.userEmail,
      photoURL: baseProfile.photoURL,
    });
  };

  const filteredAndSortedProjects = projects
    .filter((p) => {
      const matchesFilter =
        activeFilter === "ALL" ? true : p.tag === activeFilter;
      const authorResolve =
        allProfiles[p.userId]?.name || p.authorName || p.userEmail || "";
      const matchesSearch =
        searchQuery.trim() === ""
          ? true
          : (p.title?.toLowerCase() || "").includes(
              searchQuery.toLowerCase(),
            ) ||
            (p.desc?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
            authorResolve.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "LIKES")
        return (b.likes?.length || 0) - (a.likes?.length || 0);
      if (sortBy === "VIEWS") return (b.views || 0) - (a.views || 0);
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    });

  const myProjects = projects.filter((p) => p.userEmail === user?.email);
  const totalLikesReceived = myProjects.reduce(
    (acc, curr) => acc + (curr.likes?.length || 0),
    0,
  );

  const viewedProfileProjects = viewedProfile
    ? projects.filter(
        (p) =>
          p.userId === viewedProfile.userId ||
          p.userEmail === viewedProfile.email,
      )
    : [];

  if (user) {
    return (
      <div className="main-container">
        <div className="cyber-grid"></div>
        <div className="dashboard-container">
          <header className="dashboard-header">
            <div className="agent-info">
              <h1>
                AGENT: {profileName || user.email.split("@")[0]}
                {isAdmin && (
                  <span
                    style={{
                      color: "#ef4444",
                      fontSize: "10px",
                      marginLeft: "10px",
                    }}
                  >
                    [SUPER_ADMIN]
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

            <div className="header-buttons">
              <select
                value={currentTheme}
                onChange={(e) => setCurrentTheme(e.target.value)}
                className="theme-select"
              >
                <option value="NEON_CYAN">⚡ CYAN_NEON</option>
                <option value="GOLDEN_DARK">👑 GOLDEN_DARK</option>
                <option value="CYBER_GREEN">📟 CYBER_GREEN</option>
              </select>

              <button
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="notif-btn"
                style={{ position: "relative" }}
              >
                🔔{" "}
                {notifications.length > 0 && (
                  <span className="notif-badge">{notifications.length}</span>
                )}
              </button>

              {showNotifDropdown && (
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
                    <span
                      style={{ fontSize: "10px", color: "var(--text-muted)" }}
                    >
                      // CHANNELS
                    </span>
                    <button
                      onClick={clearNotifications}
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
                        NO NEW INCOMING DATA_
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          style={{
                            fontSize: "11px",
                            padding: "6px 0",
                            borderBottom: "1px solid #1e293b",
                          }}
                        >
                          ⚡ <strong>{n.sender}</strong> {n.text}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={() =>
                  setViewMode(
                    viewMode === "DASHBOARD" ? "PROFILE" : "DASHBOARD",
                  )
                }
                className="add-project-btn"
                style={{
                  borderColor: "var(--profile-btn-color)",
                  color: "var(--profile-btn-color)",
                }}
              >
                {viewMode === "DASHBOARD" ? "👤 MY_PROFILE" : "🖥️ DASHBOARD"}
              </button>
              {viewMode === "DASHBOARD" && (
                <button
                  onClick={() => setShowUploadForm(!showUploadForm)}
                  className="add-project-btn"
                >
                  {showUploadForm ? "CLOSE_FILE" : "ADD NEW PROJECT"}
                </button>
              )}
              <button onClick={() => signOut(auth)} className="logout-btn">
                LOGOUT
              </button>
            </div>
          </header>

          {viewMode === "PROFILE" ? (
            <ProfileView
              user={user}
              profileName={profileName}
              profileBio={profileBio}
              profilePhoto={profilePhoto}
              profilePhotoUploading={profilePhotoUploading}
              setProfilePhotoUploading={setProfilePhotoUploading}
              onPhotoReady={(downloadURL, profileData) => {
                setProfilePhoto(downloadURL);
                setProfileName(profileData.name);
                setProfileBio(profileData.bio);
                setAllProfiles((prev) => ({
                  ...prev,
                  [user.uid]: {
                    ...(prev[user.uid] || {}),
                    ...profileData,
                    userId: user.uid,
                  },
                }));
              }}
              onProfileSubmit={handleUpdateProfile}
              onProfileNameChange={setProfileName}
              onProfileBioChange={setProfileBio}
              myProjects={myProjects}
              totalLikesReceived={totalLikesReceived}
              onDeleteProject={handleDeleteProject}
            >
              <div className="password-change-section">
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => {
                    setShowPasswordForm(!showPasswordForm);
                    setPasswordMsg({ text: "", type: "" });
                  }}
                >
                  {showPasswordForm
                    ? "CLOSE_PASSWORD_FORM"
                    : "🔑 CHANGE_PASSWORD"}
                </button>

                {showPasswordForm && (
                  <form
                    onSubmit={handleChangePassword}
                    className="password-change-form"
                  >
                    {passwordMsg.text && (
                      <div className={`alert ${passwordMsg.type}`}>
                        {passwordMsg.text}
                      </div>
                    )}
                    <input
                      type="password"
                      required
                      placeholder="ძველი პაროლი"
                      className="form-input"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                    />
                    <input
                      type="password"
                      required
                      placeholder="ახალი პაროლი"
                      className="form-input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <input
                      type="password"
                      required
                      placeholder="გაიმეორეთ ახალი პაროლი"
                      className="form-input"
                      value={newPasswordConfirm}
                      onChange={(e) => setNewPasswordConfirm(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="save-btn"
                      disabled={passwordLoading}
                    >
                      {passwordLoading ? "WAIT..." : "SAVE_NEW_PASSWORD_"}
                    </button>
                  </form>
                )}
              </div>
            </ProfileView>
          ) : (
            <>
              <div style={{ marginBottom: "20px" }}>
                <input
                  type="text"
                  placeholder="// SEARCH_MATRIX_BY_TITLE_OR_AGENT..."
                  className="form-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    borderColor: searchQuery
                      ? "var(--primary-color)"
                      : "#1e293b",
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
                  {[
                    "ALL",
                    "FRONTEND",
                    "BACKEND",
                    "FULLSTACK",
                    "CYBER_SECURITY",
                  ].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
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
                  {["NEWEST", "LIKES", "VIEWS"].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setSortBy(mode)}
                      style={{
                        background:
                          sortBy === mode
                            ? "var(--primary-color)"
                            : "transparent",
                        color:
                          sortBy === mode ? "#020617" : "var(--text-muted)",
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
                  <form onSubmit={handleUploadProject}>
                    <input
                      type="text"
                      required
                      placeholder="TITLE"
                      className="form-input"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                    />
                    <textarea
                      required
                      placeholder="DESC"
                      className="form-textarea"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                    ></textarea>
                    <input
                      type="url"
                      placeholder="PROJECT LIVE LINK (OPTIONAL) - https://..."
                      className="form-input"
                      value={newLink}
                      onChange={(e) => setNewLink(e.target.value)}
                    />
                    <select
                      className="form-input"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      style={{
                        background: "#070d1e",
                        color: "var(--primary-color)",
                      }}
                    >
                      <option value="FRONTEND">FRONTEND</option>
                      <option value="BACKEND">BACKEND</option>
                      <option value="FULLSTACK">DAILY</option>
                      <option value="CYBER_SECURITY">CYBER_SECURITY</option>
                    </select>
                    <label
                      className="action-btn"
                      style={{
                        display: "inline-block",
                        textAlign: "center",
                        marginBottom: "15px",
                        cursor: "pointer",
                        width: "100%",
                      }}
                    >
                      {newImage ? "✓ IMAGE_READY" : "// ATTACH_ANY_IMAGE_FILE"}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleImageFile}
                      />
                    </label>
                    <button
                      type="submit"
                      className="save-btn"
                      style={{
                        width: "100%",
                        background: "var(--primary-color)",
                        color: "#020617",
                      }}
                    >
                      SAVE_TO_CLOUD_
                    </button>
                  </form>
                </div>
              )}

              <div className="projects-grid">
                {filteredAndSortedProjects.length === 0 ? (
                  <p className="no-projects">
                    NO MATCHING UNITS FOUND IN MATRIX_
                  </p>
                ) : (
                  filteredAndSortedProjects.map((work) => {
                    const authorProfileEntry = Object.entries(allProfiles).find(
                      ([profileId, profile]) =>
                        profileId === work.userId ||
                        profile.email === work.userEmail,
                    );
                    const resolvedUserId =
                      work.userId || authorProfileEntry?.[0] || "";
                    const resolvedAuthor =
                      authorProfileEntry?.[1]?.name ||
                      work.authorName ||
                      work.userEmail?.split("@")[0];
                    return (
                      <div key={work.id} className="project-card">
                        {(work.userEmail === user.email || isAdmin) && (
                          <button
                            onClick={() => handleDeleteProject(work.id)}
                            className="delete-card-btn"
                          >
                            [X]
                          </button>
                        )}
                        {work.image && (
                          <div className="project-img-container">
                            <img
                              src={work.image}
                              alt={work.title}
                              className="project-img"
                            />
                          </div>
                        )}
                        <h3>{work.title}</h3>
                        <p>{work.desc}</p>
                        {work.link && (
                          <a
                            href={work.link}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => handleViewProject(work)}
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
                            LAUNCH_PROJECT_ 🌐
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
                            {work.tag === "FULLSTACK" ? "DAILY" : work.tag}
                          </span>
                          <button
                            onClick={() => handleLikeProject(work)}
                            style={{
                              background: "transparent",
                              border: "none",
                              color: work.likes?.includes(user.email)
                                ? "#ef4444"
                                : "#64748b",
                              cursor: "pointer",
                              fontSize: "12px",
                            }}
                          >
                            {work.likes?.includes(user.email) ? "❤️" : "🤍"} [
                            {work.likes?.length || 0}]
                          </button>
                          <span style={{ fontSize: "11px", color: "#64748b" }}>
                            👀 [{work.views || 0}]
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
                              className="inline-profile-btn"
                              onClick={() =>
                                openUserProfile(
                                  resolvedUserId,
                                  work,
                                  resolvedAuthor,
                                )
                              }
                            >
                              {resolvedAuthor}
                            </button>
                            {isAdmin && work.userEmail !== user.email && (
                              <button
                                onClick={() => handleBanUser(work.userEmail)}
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
                        <div
                          className="comments-section"
                          style={{ marginTop: "10px" }}
                        >
                          <div
                            className="comments-list"
                            style={{
                              maxHeight: "120px",
                              overflowY: "auto",
                              marginBottom: "10px",
                            }}
                          >
                            {(work.comments || []).map((com) => (
                              <div
                                key={com.id}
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
                                  <strong
                                    style={{ color: "var(--primary-color)" }}
                                  >
                                    {com.author}:
                                  </strong>{" "}
                                  {com.text}
                                </span>
                                {(com.email === user.email || isAdmin) && (
                                  <button
                                    onClick={() =>
                                      handleDeleteComment(work, com.id)
                                    }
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
                          <form
                            onSubmit={(e) => handleAddCommentReal(e, work)}
                            style={{ display: "flex", gap: "5px" }}
                          >
                            <input
                              type="text"
                              placeholder="Write a comment..."
                              className="form-input"
                              style={{
                                padding: "5px",
                                fontSize: "11px",
                                margin: 0,
                              }}
                              value={commentInputs[work.id] || ""}
                              onChange={(e) =>
                                setCommentInputs({
                                  ...commentInputs,
                                  [work.id]: e.target.value,
                                })
                              }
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
                  })
                )}
              </div>
            </>
          )}

          {viewedProfile && (
            <UserProfileModal
              profile={viewedProfile}
              projects={viewedProfileProjects}
              onClose={() => setViewedProfile(null)}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="main-container">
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
            {isRegister ? "// REGISTER_AGENT" : "// AGENT_LOGIN"}
          </h2>
          {msg.text && <div className={`alert ${msg.type}`}>{msg.text}</div>}
          <form onSubmit={handleAuth}>
            <input
              type="email"
              required
              placeholder="EMAIL"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              required
              placeholder="PASSWORD"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {isRegister && (
              <input
                type="password"
                required
                placeholder="CONFIRM"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            )}
            <button type="submit" className="action-btn">
              {loading ? "WAIT..." : isRegister ? "CREATE_ID" : "AUTHORIZE_"}
            </button>
            {!isRegister && (
              <button
                type="button"
                onClick={handleGoogleAuth}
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
            onClick={() => setIsRegister(!isRegister)}
            style={{
              cursor: "pointer",
              textAlign: "center",
              marginTop: "20px",
              fontSize: "10px",
              color: "#475569",
            }}
          >
            {isRegister ? ">> RETURN TO LOGIN" : ">> CREATE NEW AGENT CORE_ID"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;