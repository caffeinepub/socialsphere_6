import type { UserProfile } from "@/backend.d";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Bell, Home, User, Zap } from "lucide-react";

type Page = "home" | "profile" | "notifications";

interface NavBarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  currentUser: UserProfile | null;
}

export function NavBar({ currentPage, onNavigate, currentUser }: NavBarProps) {
  const navItems: {
    id: Page;
    label: string;
    icon: React.ReactNode;
    ocid: string;
  }[] = [
    {
      id: "home",
      label: "Home",
      icon: <Home size={20} />,
      ocid: "nav.home.link",
    },
    {
      id: "profile",
      label: "Profile",
      icon: <User size={20} />,
      ocid: "nav.profile.link",
    },
    {
      id: "notifications",
      label: "Alerts",
      icon: <Bell size={20} />,
      ocid: "nav.notifications.link",
    },
  ];

  const avatarUrl =
    currentUser?.avatarUrl ||
    (currentUser
      ? `https://i.pravatar.cc/150?u=${currentUser.id.toString()}`
      : undefined);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border shadow-xs">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2 font-display font-bold text-xl text-primary"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg gradient-teal text-white">
            <Zap size={16} fill="currentColor" />
          </span>
          SocialSphere
        </button>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={item.ocid}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150",
                currentPage === item.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
              {currentPage === item.id && (
                <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-primary ml-0.5" />
              )}
            </button>
          ))}
        </nav>

        {currentUser && (
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            className="flex items-center gap-2"
          >
            <Avatar className="w-8 h-8 ring-2 ring-primary/20">
              <AvatarImage src={avatarUrl} alt={currentUser.displayName} />
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                {currentUser.displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </button>
        )}
      </div>
    </header>
  );
}
