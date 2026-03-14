import type { UserProfile } from "@/backend.d";
import { CreatePost } from "@/components/CreatePost";
import { PostCard } from "@/components/PostCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAllPosts,
  useFollowers,
  useFollowings,
  useMostLikedPosts,
} from "@/hooks/useQueries";
import { TrendingUp } from "lucide-react";

const SAMPLE_SUGGESTED = [
  {
    name: "Alex Rivera",
    bio: "Full-stack developer & coffee enthusiast",
    seed: "alex",
  },
  {
    name: "Priya Patel",
    bio: "UX Designer | Building delightful products",
    seed: "priya",
  },
  {
    name: "Marcus Chen",
    bio: "Entrepreneur | Founder of TechFlow",
    seed: "marcus",
  },
];

interface HomeProps {
  currentUser: UserProfile;
  onViewProfile: (userId: string) => void;
}

export function Home({ currentUser, onViewProfile }: HomeProps) {
  const { data: posts, isLoading: postsLoading } = useAllPosts();
  const { data: trendingPosts } = useMostLikedPosts();
  const { data: followers } = useFollowers(currentUser.id);
  const { data: followings } = useFollowings(currentUser.id);

  const avatarUrl =
    currentUser.avatarUrl ||
    `https://i.pravatar.cc/150?u=${currentUser.id.toString()}`;

  return (
    <div className="max-w-6xl mx-auto px-4 pt-20 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-6">
        {/* Left Sidebar */}
        <aside className="hidden lg:block space-y-4">
          <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
            <div className="h-20 gradient-profile" />
            <div className="px-4 pb-4 -mt-8">
              <button
                type="button"
                onClick={() => onViewProfile(currentUser.id.toString())}
              >
                <Avatar className="w-16 h-16 ring-4 ring-card">
                  <AvatarImage src={avatarUrl} alt={currentUser.displayName} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                    {currentUser.displayName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </button>
              <div className="mt-2">
                <h3 className="font-display font-bold text-foreground">
                  {currentUser.displayName}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {currentUser.bio}
                </p>
              </div>
              <div className="mt-3 flex gap-4 text-center">
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {followers?.length ?? 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Followers</p>
                </div>
                <div className="w-px bg-border" />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {followings?.length ?? 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Following</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Feed */}
        <main className="space-y-4 min-w-0">
          <CreatePost currentUser={currentUser} />

          {postsLoading ? (
            <div data-ocid="feed.loading_state" className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-card rounded-xl border border-border p-4 space-y-3"
                >
                  <div className="flex gap-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ))}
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
              data-ocid="feed.empty_state"
              className="bg-card rounded-xl border border-border p-12 text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 gradient-teal rounded-2xl flex items-center justify-center">
                <TrendingUp className="text-white" size={28} />
              </div>
              <h3 className="font-display font-semibold text-foreground">
                Your feed is quiet
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Follow some people or create a post to get started!
              </p>
            </div>
          )}
        </main>

        {/* Right Sidebar */}
        <aside className="hidden lg:block space-y-4">
          <div className="bg-card rounded-xl border border-border shadow-card p-4">
            <h3 className="font-display font-semibold text-sm text-foreground mb-3">
              People You May Know
            </h3>
            <div className="space-y-3">
              {SAMPLE_SUGGESTED.map((user) => (
                <div key={user.seed} className="flex items-center gap-2">
                  <Avatar className="w-9 h-9">
                    <AvatarImage
                      src={`https://i.pravatar.cc/150?u=${user.seed}`}
                      alt={user.name}
                    />
                    <AvatarFallback className="text-xs">
                      {user.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.bio}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs px-2 py-1 h-6 text-primary border-primary/30"
                  >
                    Follow
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {trendingPosts && trendingPosts.length > 0 && (
            <div className="bg-card rounded-xl border border-border shadow-card p-4">
              <h3 className="font-display font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                <TrendingUp size={14} className="text-accent" /> Trending
              </h3>
              <div className="space-y-3">
                {trendingPosts.slice(0, 4).map((post) => (
                  <div key={post.id.toString()} className="space-y-1">
                    <p className="text-xs text-foreground line-clamp-2 leading-relaxed">
                      {post.content}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {post.likeCount.toString()} likes ·{" "}
                      {post.authorDisplayName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground text-center px-2">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              caffeine.ai
            </a>
          </p>
        </aside>
      </div>
    </div>
  );
}
