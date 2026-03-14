import type { Post } from "@/backend.d";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddComment,
  usePostComments,
  useToggleLike,
} from "@/hooks/useQueries";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/utils/time";
import { Heart, MessageCircle, Send, Share2 } from "lucide-react";
import { useState } from "react";

interface PostCardProps {
  post: Post;
  index: number;
  currentUserId?: string;
}

export function PostCard({ post, index }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [optimisticLiked, setOptimisticLiked] = useState<boolean | null>(null);
  const [optimisticLikeCount, setOptimisticLikeCount] = useState<bigint | null>(
    null,
  );

  const { data: comments, isLoading: commentsLoading } = usePostComments(
    showComments ? post.id : null,
  );
  const toggleLike = useToggleLike();
  const addComment = useAddComment();

  const avatarUrl = `https://i.pravatar.cc/150?u=${post.authorId.toString()}`;
  const likeCount =
    optimisticLikeCount !== null ? optimisticLikeCount : post.likeCount;
  const ocidIndex = Math.min(index + 1, 10);

  const handleLike = () => {
    const newLiked = !(optimisticLiked ?? false);
    setOptimisticLiked(newLiked);
    setOptimisticLikeCount(likeCount + (newLiked ? 1n : -1n));
    toggleLike.mutate(post.id, {
      onError: () => {
        setOptimisticLiked(null);
        setOptimisticLikeCount(null);
      },
    });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment.mutate(
      { postId: post.id, content: commentText.trim() },
      { onSuccess: () => setCommentText("") },
    );
  };

  return (
    <article
      data-ocid={`post.item.${ocidIndex}`}
      className="bg-card rounded-xl border border-border shadow-card hover:shadow-card-hover transition-shadow duration-200"
    >
      <div className="flex items-center gap-3 p-4 pb-3">
        <Avatar className="w-10 h-10">
          <AvatarImage src={avatarUrl} alt={post.authorDisplayName} />
          <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
            {post.authorDisplayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-foreground truncate">
            {post.authorDisplayName}
          </p>
          <p className="text-xs text-muted-foreground">
            {timeAgo(post.timestamp)}
          </p>
        </div>
      </div>

      <div className="px-4 pb-3">
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      </div>

      {post.imageUrl && (
        <div className="px-4 pb-3">
          <img
            src={post.imageUrl}
            alt={post.authorDisplayName}
            className="w-full rounded-lg object-cover max-h-80"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      )}

      {(likeCount > 0n || post.commentCount > 0n) && (
        <div className="px-4 pb-2 flex items-center gap-3 text-xs text-muted-foreground">
          {likeCount > 0n && (
            <span>
              {likeCount.toString()} {likeCount === 1n ? "like" : "likes"}
            </span>
          )}
          {post.commentCount > 0n && (
            <span className="ml-auto">
              {post.commentCount.toString()}{" "}
              {post.commentCount === 1n ? "comment" : "comments"}
            </span>
          )}
        </div>
      )}

      <div className="px-4 py-2 border-t border-border flex items-center gap-1">
        <Button
          data-ocid="post.like.button"
          variant="ghost"
          size="sm"
          onClick={handleLike}
          disabled={toggleLike.isPending}
          className={cn(
            "flex-1 gap-2 text-sm font-medium transition-colors",
            optimisticLiked
              ? "text-red-500 hover:text-red-600"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Heart
            size={18}
            className={cn(optimisticLiked ? "fill-current" : "")}
          />
          Like
        </Button>
        <Button
          data-ocid="post.comment.button"
          variant="ghost"
          size="sm"
          onClick={() => setShowComments((v) => !v)}
          className="flex-1 gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <MessageCircle size={18} />
          Comment
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <Share2 size={18} />
          Share
        </Button>
      </div>

      {showComments && (
        <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
          <form
            onSubmit={handleCommentSubmit}
            className="flex items-center gap-2"
          >
            <Input
              data-ocid="post.comment.input"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 h-8 text-sm"
            />
            <Button
              data-ocid="post.comment.submit_button"
              type="submit"
              size="sm"
              variant="ghost"
              disabled={!commentText.trim() || addComment.isPending}
              className="text-primary hover:text-primary h-8 px-2"
            >
              <Send size={16} />
            </Button>
          </form>

          {commentsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-4/5" />
            </div>
          ) : comments && comments.length > 0 ? (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment.id.toString()} className="flex gap-2">
                  <Avatar className="w-7 h-7 flex-shrink-0">
                    <AvatarImage
                      src={`https://i.pravatar.cc/150?u=${comment.authorId.toString()}`}
                    />
                    <AvatarFallback className="bg-muted text-xs">
                      {comment.authorDisplayName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg px-3 py-1.5 flex-1">
                    <p className="text-xs font-semibold text-foreground">
                      {comment.authorDisplayName}
                    </p>
                    <p className="text-xs text-foreground/80 mt-0.5">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No comments yet. Be the first!
            </p>
          )}
        </div>
      )}
    </article>
  );
}
