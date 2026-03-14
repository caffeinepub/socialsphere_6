import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateUserProfile } from "@/hooks/useQueries";
import { Loader2, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface SetupProps {
  onComplete: () => void;
}

export function Setup({ onComplete }: SetupProps) {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");

  const updateProfile = useUpdateUserProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile.mutate(
      {
        displayName: name.trim(),
        bio: bio.trim(),
        avatarUrl: avatar.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Welcome to SocialSphere!");
          onComplete();
        },
        onError: () => toast.error("Failed to set up profile"),
      },
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="flex items-center justify-center w-12 h-12 rounded-2xl gradient-teal text-white">
              <Zap size={22} fill="currentColor" />
            </span>
          </div>
          <h1 className="font-display font-bold text-3xl text-foreground">
            Welcome to SocialSphere
          </h1>
          <p className="text-muted-foreground mt-2">
            Set up your profile to get started
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-card p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="setup-name">Display Name *</Label>
              <Input
                id="setup-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="setup-bio">Bio</Label>
              <Textarea
                id="setup-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell the world about yourself..."
                className="resize-none"
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="setup-avatar">Avatar URL (optional)</Label>
              <Input
                id="setup-avatar"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <Button
              type="submit"
              disabled={!name.trim() || updateProfile.isPending}
              className="w-full gradient-teal text-white border-0 h-11 text-base"
            >
              {updateProfile.isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" /> Setting
                  up...
                </>
              ) : (
                "Get Started →"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
