import { NavBar } from "@/components/NavBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useCurrentUserProfile } from "@/hooks/useQueries";
import { Home } from "@/pages/Home";
import { Notifications } from "@/pages/Notifications";
import { Profile } from "@/pages/Profile";
import { Setup } from "@/pages/Setup";
import type { Principal } from "@icp-sdk/core/principal";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Zap } from "lucide-react";
import { useState } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

type Page = "home" | "profile" | "notifications";

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [viewingUserId, setViewingUserId] = useState<Principal | null>(null);

  const { identity, login, loginStatus, isInitializing } =
    useInternetIdentity();
  const { isFetching } = useActor();
  const {
    data: currentUser,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useCurrentUserProfile();

  const isLoggedIn = !!identity;
  const isLoading = isInitializing || isFetching || profileLoading;

  const needsSetup =
    isLoggedIn && !isLoading && (!currentUser || !currentUser.displayName);

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    if (page === "profile") {
      setViewingUserId(currentUser?.id ?? null);
    }
  };

  const handleViewProfile = (_userId: string) => {
    setCurrentPage("profile");
  };

  const handleSetupComplete = () => {
    refetchProfile();
  };

  if (isInitializing || (isLoggedIn && isFetching)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <span className="flex items-center justify-center w-16 h-16 rounded-2xl gradient-teal text-white mx-auto">
            <Zap size={28} fill="currentColor" />
          </span>
          <div className="space-y-2">
            <Skeleton className="h-4 w-48 mx-auto" />
            <Skeleton className="h-3 w-32 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="mb-8">
            <span className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-teal text-white mb-4">
              <Zap size={28} fill="currentColor" />
            </span>
            <h1 className="font-display font-bold text-4xl text-foreground">
              SocialSphere
            </h1>
            <p className="text-muted-foreground mt-3 text-lg">
              Connect, share, and discover with your community
            </p>
          </div>
          <div className="bg-card border border-border rounded-2xl shadow-card p-8 space-y-4">
            <div className="space-y-2 text-left">
              {[
                "📸 Share photos and stories",
                "💬 Connect with friends & colleagues",
                "🔔 Stay up to date with your network",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-foreground"
                >
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={login}
              disabled={loginStatus === "logging-in"}
              className="w-full h-12 rounded-lg gradient-teal text-white font-semibold text-base transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loginStatus === "logging-in"
                ? "Connecting..."
                : "Sign in to SocialSphere"}
            </button>
            <p className="text-xs text-muted-foreground">
              Powered by Internet Identity — decentralized &amp; secure
            </p>
          </div>
          <p className="text-xs text-muted-foreground mt-6">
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
        </div>
      </div>
    );
  }

  if (needsSetup) {
    return <Setup onComplete={handleSetupComplete} />;
  }

  if (!currentUser) {
    return null;
  }

  const profileUserId = viewingUserId ?? currentUser.id;

  return (
    <div className="min-h-screen bg-background">
      <NavBar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        currentUser={currentUser}
      />
      {currentPage === "home" && (
        <Home currentUser={currentUser} onViewProfile={handleViewProfile} />
      )}
      {currentPage === "profile" && (
        <Profile
          currentUser={currentUser}
          viewingUserId={profileUserId}
          onBack={
            viewingUserId &&
            viewingUserId.toString() !== currentUser.id.toString()
              ? () => {
                  setCurrentPage("home");
                  setViewingUserId(null);
                }
              : undefined
          }
        />
      )}
      {currentPage === "notifications" && (
        <Notifications currentUser={currentUser} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <Toaster richColors position="bottom-right" />
    </QueryClientProvider>
  );
}
