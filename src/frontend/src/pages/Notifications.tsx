import type { UserProfile } from "@/backend.d";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAllPosts, useFollowers, usePostComments } from "@/hooks/useQueries";
import { timeAgo } from "@/utils/time";
import { Bell, Heart, MessageCircle, UserPlus } from "lucide-react";

interface NotificationsProps {
  currentUser: UserProfile;
}

export function Notifications({ currentUser }: NotificationsProps) {
  const { data: allPosts, isLoading } = useAllPosts();
  const { data: followers } = useFollowers(currentUser.id);

  // Get current user's posts to simulate like notifications
  const myPosts =
    allPosts?.filter(
      (p) => p.authorId.toString() === currentUser.id.toString(),
    ) ?? [];

  // Build notifications from followers and post engagement
  type Notif = {
    id: string;
    type: "like" | "comment" | "follow";
    actorName: string;
    actorId: string;
    text: string;
    timestamp: bigint;
  };

  const notifications: Notif[] = [];

  // Follower notifications
  followers?.forEach((follower, i) => {
    notifications.push({
      id: `follow-${i}`,
      type: "follow",
      actorName: follower.displayName,
      actorId: follower.id.toString(),
      text: "started following you",
      timestamp: BigInt(Date.now() - i * 3_600_000) * 1_000_000n,
    });
  });

  // Like notifications from posts with likes
  myPosts.forEach((post, i) => {
    if (post.likeCount > 0n) {
      notifications.push({
        id: `like-${post.id}`,
        type: "like",
        actorName: `${post.likeCount} ${post.likeCount === 1n ? "person" : "people"}`,
        actorId: `like-${i}`,
        text: `liked your post: "${post.content.slice(0, 40)}${post.content.length > 40 ? "..." : ""}",`,
        timestamp: post.timestamp,
      });
    }
    if (post.commentCount > 0n) {
      notifications.push({
        id: `comment-${post.id}`,
        type: "comment",
        actorName: `${post.commentCount} ${post.commentCount === 1n ? "person" : "people"}`,
        actorId: `comment-${i}`,
        text: `commented on your post: "${post.content.slice(0, 40)}${post.content.length > 40 ? "..." : ""}",`,
        timestamp: post.timestamp,
      });
    }
  });

  notifications.sort((a, b) => Number(b.timestamp - a.timestamp));

  const iconMap = {
    like: <Heart size={14} className="text-red-500 fill-red-500" />,
    comment: <MessageCircle size={14} className="text-primary" />,
    follow: <UserPlus size={14} className="text-green-500" />,
  };

  const bgMap = {
    like: "bg-red-50",
    comment: "bg-primary/5",
    follow: "bg-green-50",
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-20 pb-12">
      <h1 className="font-display font-bold text-2xl text-foreground mb-6 flex items-center gap-2">
        <Bell size={22} /> Notifications
      </h1>

      {isLoading ? (
        <div data-ocid="notifications.loading_state" className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex gap-3 p-4 bg-card rounded-xl border border-border"
            >
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length > 0 ? (
        <ul data-ocid="notifications.list" className="space-y-2">
          {notifications.map((notif, i) => (
            <li
              key={notif.id}
              data-ocid={`notifications.item.${Math.min(i + 1, 10)}`}
              className="flex items-start gap-3 p-4 bg-card rounded-xl border border-border shadow-card hover:shadow-card-hover transition-shadow"
            >
              <div className="relative">
                <Avatar className="w-10 h-10">
                  <AvatarImage
                    src={`https://i.pravatar.cc/150?u=${notif.actorId}`}
                  />
                  <AvatarFallback className="text-xs bg-muted">
                    {notif.actorName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center ${bgMap[notif.type]} border border-border`}
                >
                  {iconMap[notif.type]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">
                  <span className="font-semibold">{notif.actorName}</span>{" "}
                  {notif.text}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {timeAgo(notif.timestamp)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div
          data-ocid="notifications.empty_state"
          className="bg-card rounded-xl border border-border p-16 text-center"
        >
          <div className="w-16 h-16 mx-auto mb-4 gradient-teal rounded-2xl flex items-center justify-center">
            <Bell className="text-white" size={28} />
          </div>
          <h3 className="font-display font-semibold text-foreground">
            All caught up!
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            No new notifications. Start engaging with people!
          </p>
        </div>
      )}
    </div>
  );
}
