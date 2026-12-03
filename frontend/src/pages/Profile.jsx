import { useState } from "react";
import { Camera, Mail, User, ArrowLeft, Save } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuthStore } from "../store/useAuthStore";

const Profile = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(authUser?.profilePic || "");

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedImage) return;

    const reader = new FileReader();

    reader.onloadend = async () => {
      await updateProfile({
        profilePic: reader.result,
      });

      setSelectedImage(null);
    };

    reader.readAsDataURL(selectedImage);
  };

  const displayName = authUser?.fullName || authUser?.name || "ChatiFy User";

  const displayEmail = authUser?.email || "No email available";

  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="app-shell min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* Back navigation */}
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to chats
        </Link>

        {/* Heading */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Profile settings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your personal information and profile picture.
          </p>
        </div>

        {/* Profile card */}
        <section className="glass-panel overflow-hidden">
          <div className="border-b border-white/[0.06] px-5 py-5 sm:px-7">
            <h2 className="font-semibold text-white">Your profile</h2>

            <p className="mt-1 text-xs text-slate-500">
              Your information is visible to other ChatiFy users.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            {/* Avatar */}
            <div className="mb-8 flex flex-col items-center">
              <div className="relative">
                <div className="avatar-ring flex size-32 items-center justify-center overflow-hidden rounded-full bg-violet-500/20 text-3xl font-bold text-violet-200">
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt="Profile"
                      className="size-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <label
                  htmlFor="profile-image"
                  className="absolute bottom-1 right-1 flex size-10 cursor-pointer items-center justify-center rounded-full border-4 border-[#141824] bg-violet-500 text-white transition hover:bg-violet-400"
                  title="Change profile picture"
                >
                  <Camera className="size-4" />
                </label>

                <input
                  id="profile-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-white">
                {displayName}
              </h3>

              <p className="mt-1 text-sm text-slate-500">{displayEmail}</p>

              <p className="mt-3 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                Active account
              </p>
            </div>

            {/* Account information */}
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Full name
                </label>

                <div className="custom-input flex items-center gap-3 opacity-80">
                  <User className="size-4 shrink-0 text-slate-500" />

                  <span className="text-sm text-slate-300">{displayName}</span>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email address
                </label>

                <div className="custom-input flex items-center gap-3 opacity-80">
                  <Mail className="size-4 shrink-0 text-slate-500" />

                  <span className="break-all text-sm text-slate-300">
                    {displayEmail}
                  </span>
                </div>
              </div>
            </div>

            {/* Save button */}
            {selectedImage && (
              <form onSubmit={handleSubmit} className="mt-7">
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="accent-button flex w-full items-center justify-center gap-2 py-3 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="size-4" />

                  {isUpdatingProfile
                    ? "Saving changes..."
                    : "Save profile picture"}
                </button>
              </form>
            )}

            <p className="mt-5 text-center text-xs text-slate-500">
              Supported image formats: JPG, PNG, WEBP. Maximum size: 5MB.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Profile;
