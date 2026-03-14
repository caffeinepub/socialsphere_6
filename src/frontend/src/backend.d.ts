import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export interface ExtendedUserProfile {
    id: Principal;
    bio: string;
    displayName: string;
    avatarUrl?: string;
    isFollowing: boolean;
}
export interface Comment {
    id: bigint;
    content: string;
    authorId: UserId;
    timestamp: bigint;
    authorDisplayName: string;
    postId: bigint;
}
export interface Like {
    id: bigint;
    userId: UserId;
    timestamp: bigint;
    postId: bigint;
}
export type PostId = bigint;
export interface Post {
    id: bigint;
    likeCount: bigint;
    content: string;
    authorId: Principal;
    imageUrl?: string;
    timestamp: bigint;
    commentCount: bigint;
    authorDisplayName: string;
}
export interface UserProfile {
    id: Principal;
    bio: string;
    displayName: string;
    avatarUrl?: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: PostId, content: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(content: string, imageUrl: string | null): Promise<void>;
    followUser(targetUserId: Principal): Promise<void>;
    getAllPosts(): Promise<Array<Post>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCurrentUserProfile(): Promise<UserProfile>;
    getFollowers(userId: Principal): Promise<Array<ExtendedUserProfile>>;
    getFollowings(userId: Principal): Promise<Array<ExtendedUserProfile>>;
    getMostCommentedPosts(): Promise<Array<Post>>;
    getMostLikedPosts(): Promise<Array<Post>>;
    getPostComments(postId: PostId): Promise<Array<Comment>>;
    getPostLikes(postId: PostId): Promise<Array<Like>>;
    getUserPosts(userId: UserId): Promise<Array<Post>>;
    getUserProfile(userId: Principal): Promise<UserProfile>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleLike(postId: PostId): Promise<void>;
    unfollowUser(targetUserId: Principal): Promise<void>;
    updateUserProfile(displayName: string, bio: string, avatarUrl: string | null): Promise<void>;
}
