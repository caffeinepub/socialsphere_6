import type {
  Comment,
  ExtendedUserProfile,
  Post,
  UserProfile,
} from "@/backend.d";
import { useActor } from "@/hooks/useActor";
import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCurrentUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getCurrentUserProfile();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllPosts() {
  const { actor, isFetching } = useActor();
  return useQuery<Post[]>({
    queryKey: ["allPosts"],
    queryFn: async () => {
      if (!actor) return [];
      const posts = await actor.getAllPosts();
      return [...posts].sort((a, b) => Number(b.timestamp - a.timestamp));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserPosts(userId: Principal | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<Post[]>({
    queryKey: ["userPosts", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      const posts = await actor.getUserPosts(userId);
      return [...posts].sort((a, b) => Number(b.timestamp - a.timestamp));
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useUserProfile(userId: Principal | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserProfile(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useFollowers(userId: Principal | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<ExtendedUserProfile[]>({
    queryKey: ["followers", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getFollowers(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useFollowings(userId: Principal | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<ExtendedUserProfile[]>({
    queryKey: ["followings", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getFollowings(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useMostLikedPosts() {
  const { actor, isFetching } = useActor();
  return useQuery<Post[]>({
    queryKey: ["mostLikedPosts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMostLikedPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePostComments(postId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Comment[]>({
    queryKey: ["postComments", postId?.toString()],
    queryFn: async () => {
      if (!actor || postId === null) return [];
      return actor.getPostComments(postId);
    },
    enabled: !!actor && !isFetching && postId !== null,
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      content,
      imageUrl,
    }: { content: string; imageUrl: string | null }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createPost(content, imageUrl);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPosts"] });
    },
  });
}

export function useToggleLike() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleLike(postId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPosts"] });
      qc.invalidateQueries({ queryKey: ["userPosts"] });
      qc.invalidateQueries({ queryKey: ["mostLikedPosts"] });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, content }: { postId: bigint; content: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addComment(postId, content);
    },
    onSuccess: (_data, { postId }) => {
      qc.invalidateQueries({ queryKey: ["postComments", postId.toString()] });
      qc.invalidateQueries({ queryKey: ["allPosts"] });
      qc.invalidateQueries({ queryKey: ["userPosts"] });
    },
  });
}

export function useFollowUser() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (targetUserId: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.followUser(targetUserId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["followers"] });
      qc.invalidateQueries({ queryKey: ["followings"] });
    },
  });
}

export function useUnfollowUser() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (targetUserId: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.unfollowUser(targetUserId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["followers"] });
      qc.invalidateQueries({ queryKey: ["followings"] });
    },
  });
}

export function useUpdateUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      displayName,
      bio,
      avatarUrl,
    }: { displayName: string; bio: string; avatarUrl: string | null }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateUserProfile(displayName, bio, avatarUrl);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
      qc.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}
