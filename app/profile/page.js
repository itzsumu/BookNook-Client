
"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [name, setName] = useState("");
  const [previewImage, setPreviewImage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPreviewImage(user.image || "");
    }
  }, [user]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setMessage("");
    setSelectedFile(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setPreviewImage(user?.image || "");
    setSelectedFile(null);
    setIsEditing(false);
    setError("");
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      let imageUrl = user?.image || "";

      // Upload the selected image to ImgBB first.
      if (selectedFile) {
        const base64Image = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            const result = reader.result?.toString() || "";
            resolve(result.split(",")[1]);
          };

          reader.onerror = () =>
            reject(new Error("Could not read the selected image."));

          reader.readAsDataURL(selectedFile);
        });

        const uploadResponse = await apiFetch("/upload-image", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: base64Image,
          }),
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadData.message || "Profile picture upload failed."
          );
        }

        imageUrl = uploadData.imageUrl;
      }

      // Update only the currently authenticated user's account.
      const result = await authClient.updateUser({
        name: name.trim(),
        image: imageUrl,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Could not update your account."
        );
      }

      setSelectedFile(null);
      setPreviewImage(imageUrl);
      setIsEditing(false);
      setMessage("Your account has been updated successfully!");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Connect Google to the currently logged-in account.
  const handleGoogleConnect = async () => {
    try {
      setLinkingGoogle(true);
      setError("");
      setMessage("");

      const result = await authClient.linkSocial({
        provider: "google",
        callbackURL: "/profile",
      });

      if (result?.error) {
        throw new Error(
          result.error.message || "Could not connect Google account."
        );
      }
    } catch (err) {
      setError(err.message || "Google connection failed.");
      setLinkingGoogle(false);
    }
  };

  if (isPending) {
    return (
      <main>
        <Navbar />
        <div className="account-loading">Loading your account...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main>
        <Navbar />
        <section className="account-page">
          <div className="account-message-card">
            <h2>Please log in</h2>
            <p>You need to log in to view your personal account.</p>
          </div>
        </section>
      </main>
    );
  }

  const initial = (user.name || user.email || "U")
    .charAt(0)
    .toUpperCase();

  return (
    <main>
      <Navbar />

      <section className="account-page">
        <div className="account-page-heading">
          <span className="eyebrow">
            <span className="eyebrow-line"></span>
            PERSONAL ACCOUNT
          </span>

          <h1>
            Account <span>Settings.</span>
          </h1>

          <p>Manage your personal information and profile details.</p>
        </div>

        <div className="account-layout">
          <aside className="account-sidebar">
            <div className="account-sidebar-user">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="Your profile"
                  className="account-sidebar-avatar"
                />
              ) : (
                <div className="account-sidebar-avatar account-avatar-placeholder">
                  {initial}
                </div>
              )}

              <div>
                <strong>{user.name || "BookNook Reader"}</strong>
                <span>{user.email}</span>
              </div>
            </div>

            <div className="account-sidebar-divider"></div>

            <div className="account-sidebar-item account-sidebar-item-active">
              <span>👤</span>
              Personal Information
            </div>
          </aside>

          <div className="account-content">
            <div className="account-content-heading">
              <div>
                <h2>Personal Information</h2>
                <p>Update your profile details here.</p>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  className="account-edit-button"
                  onClick={() => {
                    setIsEditing(true);
                    setMessage("");
                    setError("");
                  }}
                >
                  ✎ Edit Profile
                </button>
              )}
            </div>

            {message && (
              <div className="account-success-message">
                {message}
              </div>
            )}

            {error && (
              <div className="account-error-message">
                {error}
              </div>
            )}

            <div className="account-profile-photo-section">
              <div className="account-large-avatar">
                {previewImage ? (
                  <img src={previewImage} alt="Profile" />
                ) : (
                  <span>{initial}</span>
                )}
              </div>

              <div className="account-photo-info">
                <strong>Profile Picture</strong>
                <p>Choose a photo that represents you.</p>

                {isEditing && (
                  <>
                    <button
                      type="button"
                      className="account-upload-button"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Change Photo
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      hidden
                    />

                    <span className="account-photo-hint">
                      JPG, PNG or other image formats. Maximum 5 MB.
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="account-form-divider"></div>

            {/* Connected Accounts */}
            <div className="account-content-heading">
              <div>
                <h2>Connected Accounts</h2>
                <p>
                  Connect your Google account to sign in more easily.
                </p>
              </div>
            </div>

            <div className="account-form-field">
              <label>Google Account</label>

              <div className="account-readonly-field">
                <span>Google</span>

                <button
                  type="button"
                  className="account-upload-button"
                  onClick={handleGoogleConnect}
                  disabled={linkingGoogle}
                >
                  {linkingGoogle ? "Connecting..." : "Connect Google"}
                </button>
              </div>
            </div>

            <div className="account-form-divider"></div>

            <div className="account-form">
              <div className="account-form-field">
                <label htmlFor="account-name">Full Name</label>

                {isEditing ? (
                  <input
                    id="account-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    maxLength={80}
                  />
                ) : (
                  <div className="account-readonly-field">
                    {user.name || "Not provided"}
                  </div>
                )}
              </div>

              <div className="account-form-field">
                <label htmlFor="account-email">Email Address</label>

                <div className="account-readonly-field">
                  {user.email}
                  <span className="account-verified-label">
                    Account Email
                  </span>
                </div>
              </div>

              <div className="account-form-field">
                <label>Account ID</label>

                <div className="account-readonly-field account-id-field">
                  {user.id}
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="account-form-actions">
                <button
                  type="button"
                  className="account-cancel-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="account-save-button"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a href="/" className="brand footer-brand">
          <span className="brand-icon">B.</span>
          <span>BookNook</span>
        </a>

        <p>A little corner for every reader.</p>

        <span className="copyright">
          © {new Date().getFullYear()} BookNook. Made for book lovers.
        </span>
      </footer>
    </main>
  );
}
