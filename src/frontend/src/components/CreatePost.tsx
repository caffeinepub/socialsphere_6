import type { UserProfile } from "@/backend.d";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreatePost } from "@/hooks/useQueries";
import { ImageIcon, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CreatePostProps {
  currentUser: UserProfile;
}

export function CreatePost({ currentUser }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);

  const createPost = useCreatePost();

  const avatarUrl =
    currentUser.avatarUrl ||
    `https://i.pravatar.cc/150?u=${currentUser.id.toString()}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createPost.mutate(
      { content: content.trim(), imageUrl: imageUrl.trim() || null },
      {
        onSuccess: () => {
          setContent("");
          setImageUrl("");
          setShowImageInput(false);
          toast.success("Post shared!");
        },
        onError: () => toast.error("Failed to create post"),
      },
    );
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-card p-4">
      <div className="flex gap-3">
        <Avatar className="w-10 h-10 flex-shrink-0">
          <AvatarImage src={avatarUrl} alt={currentUser.displayName} />
          <AvatarFallback className="bg-primary/10 text-primary font-bold">
            {currentUser.displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <form onSubmit={handleSubmit} className="flex-1 space-y-3">
          <Textarea
            data-ocid="feed.create_post.textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`What's on your mind, ${currentUser.displayName.split(" ")[0]}?`}
            className="resize-none border-0 bg-muted/50 focus-visible:ring-1 text-sm min-h-[72px]"
          />
          {showImageInput && (
            <div className="flex gap-2">
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste an image URL..."
                className="text-sm"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowImageInput(false);
                  setImageUrl("");
                }}
                className="px-2"
              >
                <X size={16} />
              </Button>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-border pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowImageInput((v) => !v)}
              className="text-muted-foreground gap-2 text-xs"
            >
              <ImageIcon size={16} />
              Photo
            </Button>
            <Button
              data-ocid="feed.create_post.submit_button"
              type="submit"
              size="sm"
              disabled={!content.trim() || createPost.isPending}
              className="gradient-teal text-white border-0 px-6"
            >
              {createPost.isPending ? (
                <Loader2 size={14} className="animate-spin mr-1" />
              ) : null}
              {createPost.isPending ? "Posting..." : "Post"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
