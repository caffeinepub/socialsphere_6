# SocialSphere

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- User authentication and profiles (avatar, bio, display name)
- News feed showing posts from all users in chronological order
- Post creation: text and image posts
- Like and comment system on posts
- Friends/follow system (follow users, see follower/following counts)
- Navigation bar: Home (feed), Profile, Notifications
- Notifications for likes, comments, and new followers
- Sidebar showing current user profile info and suggested users
- Sample users and posts seeded on first load

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- User profiles: create/update profile (displayName, bio, avatarUrl), get profile by principal
- Posts: create post (text + optional imageUrl), get all posts (feed), get posts by user
- Likes: toggle like on a post, get like count per post
- Comments: add comment to a post, get comments for a post
- Follow system: follow/unfollow user, get followers/following lists
- Notifications: record events (like, comment, follow), get notifications for current user
- Seed data: sample profiles and posts auto-generated on first use

### Frontend (React + TypeScript)
- App layout: left sidebar (profile info + nav), center feed, right sidebar (suggestions/activity)
- NavBar with Home, Profile, Notifications icons
- Feed page: PostCard components with like/comment actions, infinite-scroll style list
- Profile page: user header (avatar, bio, stats), user's posts grid
- Notifications page: activity list (likes, comments, follows)
- Post creation modal/form with text and image URL input
- Follow button on profile pages and sidebar suggestions
- Sample avatars using placeholder image service
