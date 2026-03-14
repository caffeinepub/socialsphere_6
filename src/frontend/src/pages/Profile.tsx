import type { UserProfile } from "@/backend.d";
import { PostCard } from "@/components/PostCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useFollowUser,
  useFollowers,
  useFollowings,
  useUnfollowUser,
  useUpdateUserProfile,
  useUserPosts,
  useUserProfile,
} from "@/hooks/useQueries";
import type { Principal } from "@icp-sdk/core/principal";
import {
  ArrowLeft,
  Edit2,
  Grid,
  Loader2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ProfileProps {
  currentUser: UserProfile;
  viewingUserId: Principal;
  onBack?: () => void;
}

export function Profile({ currentUser, viewingUserId, onBack }: ProfileProps) {
  const isOwnProfile = currentUser.id.toString() === viewingUserId.toString();

  const { data: profile, isLoading: profileLoading } =
    useUserProfile(viewingUserId);
  const { data: posts, isLoading: postsLoading } = useUserPosts(viewingUserId);
  const { data: followers } = useFollowers(viewingUserId);
  const { data: followings } = useFollowings(viewingUserId);

  const followUser = useFollowUser();
  const unfollowUser = useUnfollowUser();
  const updateProfile = useUpdateUserProfile();

  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatar, setEditAvatar] = useState("");

  const displayProfile = profile ?? currentUser;
  const avatarUrl =
    displayProfile.avatarUrl ||
    `https://i.pravatar.cc/150?u=${viewingUserId.toString()}`;

  const isFollowing =
    followers?.some((f) => f.id.toString() === currentUser.id.toString()) ??
    false;

  const handleEditStart = () => {
    setEditName(displayProfile.displayName);
    setEditBio(displayProfile.bio);
    setEditAvatar(displayProfile.avatarUrl ?? "");
    setEditMode(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(
      { displayName: editName, bio: editBio, avatarUrl: editAvatar || null },
      {
        onSuccess: () => {
          setEditMode(false);
          toast.success("Profile updated!");
        },
        onError: () => toast.error("Failed to update profile"),
      },
    );
  };

  const handleFollow = () => {
    followUser.mutate(viewingUserId, {
      onSuccess: () => toast.success(`Following ${displayProfile.displayName}`),
      onError: () => toast.error("Failed to follow user"),
    });
  };

  const handleUnfollow = () => {
    unfollowUser.mutate(viewingUserId, {
      onSuccess: () =>
        toast.success(`Unfollowed ${displayProfile.displayName}`),
      onError: () => toast.error("Failed to unfollow"),
    });
  };

  if (profileLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-20 pb-12 space-y-6">
        <Skeleton className="h-48 w-full rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 pt-20 pb-12 space-y-6">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={16} /> Back to feed
        </button>
      )}

      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="h-40 gradient-profile relative">
          <img
            src="/assets/generated/social-bg.dim_1200x400.jpg"
            alt="Profile banner"
            className="w-full h-full object-cover opacity-60"
          />
        </div>
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-12 mb-4">
            <Avatar className="w-24 h-24 ring-4 ring-card">
              <AvatarImage src={avatarUrl} alt={displayProfile.displayName} />
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                {displayProfile.displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex gap-2 mb-2">
              {isOwnProfile ? (
                <Button
                  data-ocid="profile.edit.toggle"
                  variant="outline"
                  size="sm"
                  onClick={
                    editMode ? () => setEditMode(false) : handleEditStart
                  }
                  className="gap-2"
                >
                  <Edit2 size={14} />
                  {editMode ? "Cancel" : "Edit Profile"}
                </Button>
              ) : isFollowing ? (
                <Button
                  data-ocid="profile.unfollow.button"
                  variant="outline"
                  size="sm"
                  onClick={handleUnfollow}
                  disabled={unfollowUser.isPending}
                  className="gap-2"
                >
                  <UserCheck size={14} />
                  Following
                </Button>
              ) : (
                <Button
                  data-ocid="profile.follow.button"
                  size="sm"
                  onClick={handleFollow}
                  disabled={followUser.isPending}
                  className="gradient-teal text-white border-0 gap-2"
                >
                  <UserPlus size={14} />
                  Follow
                </Button>
              )}
            </div>
          </div>

          {editMode ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-name">Display Name</Label>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-bio">Bio</Label>
                <Textarea
                  id="edit-bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell people about yourself..."
                  className="resize-none"
                  rows={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-avatar">Avatar URL (optional)</Label>
                <Input
                  id="edit-avatar"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <Button
                data-ocid="profile.edit.save_button"
                type="submit"
                disabled={!editName.trim() || updateProfile.isPending}
                className="gradient-teal text-white border-0"
              >
                {updateProfile.isPending ? (
                  <Loader2 size={14} className="animate-spin mr-2" />
                ) : null}
                Save Changes
              </Button>
            </form>
          ) : (
            <div>
              <h1 className="font-display font-bold text-2xl text-foreground">
                {displayProfile.displayName}
              </h1>
              {displayProfile.bio && (
                <p className="text-sm text-muted-foreground mt-1 max-w-md">
                  {displayProfile.bio}
                </p>
              )}
              <div className="flex gap-6 mt-4 text-sm">
                <div>
                  <span className="font-bold text-foreground">
                    {posts?.length ?? 0}
                  </span>
                  <span className="text-muted-foreground ml-1">Posts</span>
                </div>
                <div>
                  <span className="font-bold text-foreground">
                    {followers?.length ?? 0}
                  </span>
                  <span className="text-muted-foreground ml-1">Followers</span>
                </div>
                <div>
                  <span className="font-bold text-foreground">
                    {followings?.length ?? 0}
                  </span>
                  <span className="text-muted-foreground ml-1">Following</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div>
        <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
          <Grid size={16} /> Posts
        </h2>
        {postsLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        ) : posts && posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((post, idx) => (
              <PostCard
                key={post.id.toString()}
                post={post}
                index={idx}
                currentUserId={currentUser.id.toString()}
              />
            ))}
          </div>
        ) : (
          <div
            data-ocid="profile.posts.empty_state"
            className="bg-card rounded-xl border border-border p-10 text-center"
          >
            <p className="text-muted-foreground text-sm">No posts yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
