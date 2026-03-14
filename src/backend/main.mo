import Set "mo:core/Set";
import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Timer "mo:core/Timer";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Int "mo:core/Int";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Components
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type UserId = Principal;
  type PostId = Nat;
  type LikeId = Nat;
  type CommentId = Nat;
  type NotificationId = Nat;

  public type UserProfile = {
    id : Principal;
    displayName : Text;
    bio : Text;
    avatarUrl : ?Text;
  };

  public type ExtendedUserProfile = {
    id : Principal;
    displayName : Text;
    bio : Text;
    avatarUrl : ?Text;
    isFollowing : Bool;
  };

  public type Post = {
    id : Nat;
    authorId : Principal;
    authorDisplayName : Text;
    content : Text;
    imageUrl : ?Text;
    timestamp : Int;
    likeCount : Nat;
    commentCount : Nat;
  };

  public type Comment = {
    id : Nat;
    postId : Nat;
    authorId : UserId;
    authorDisplayName : Text;
    content : Text;
    timestamp : Int;
  };

  public type Like = {
    id : Nat;
    postId : Nat;
    userId : UserId;
    timestamp : Int;
  };

  public type Notification = {
    id : Nat;
    userId : UserId;
    message : Text;
    timestamp : Int;
    read : Bool;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let posts = Map.empty<Nat, Post>();
  let comments = Map.empty<Nat, Comment>();
  let likes = Map.empty<Nat, Like>();
  let followers = Map.empty<Principal, Set.Set<Principal>>();
  let followings = Map.empty<Principal, Set.Set<Principal>>();
  let notifications = Map.empty<Nat, Notification>();

  var postIdCounter = 1;
  var commentIdCounter = 1;
  var likeIdCounter = 1;
  var notificationIdCounter = 1;

  module ExtendedUserProfile {
    public func compare(profile1 : ExtendedUserProfile, profile2 : ExtendedUserProfile) : Order.Order {
      Principal.compare(profile1.id, profile2.id);
    };
  };

  // Helper functions
  func getCurrentTime() : Int {
    Time.now();
  };

  func getNextPostId() : Nat {
    let result = postIdCounter;
    postIdCounter += 1;
    result;
  };

  func getNextCommentId() : Nat {
    let result = commentIdCounter;
    commentIdCounter += 1;
    result;
  };

  func getNextLikeId() : Nat {
    let result = likeIdCounter;
    likeIdCounter += 1;
    result;
  };

  func getNextNotificationId() : Nat {
    let result = notificationIdCounter;
    notificationIdCounter += 1;
    result;
  };

  // User Profile Functions
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func updateUserProfile(displayName : Text, bio : Text, avatarUrl : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    let profile : UserProfile = {
      id = caller;
      displayName;
      bio;
      avatarUrl;
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(userId : Principal) : async UserProfile {
    switch (userProfiles.get(userId)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getCurrentUserProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their profile");
    };
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) { profile };
    };
  };

  func convertToExtendedUserProfiles(caller : Principal, targetIds : [Principal]) : [ExtendedUserProfile] {
    let callerFollowings = followings.get(caller);
    targetIds.map(
      func(id) {
        switch (userProfiles.get(id)) {
          case (?profile) {
            {
              id = profile.id;
              displayName = profile.displayName;
              bio = profile.bio;
              avatarUrl = profile.avatarUrl;
              isFollowing = switch (callerFollowings) {
                case (null) { false };
                case (?s) { s.contains(id) };
              };
            };
          };
          case (null) { Runtime.trap("User does not exist") };
        };
      }
    );
  };

  // Post Functions
  public shared ({ caller }) func createPost(content : Text, imageUrl : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let postId = getNextPostId();
    let authorDisplayName : Text = switch (userProfiles.get(caller)) {
      case (?profile) { profile.displayName };
      case (null) { Runtime.trap("User profile not found") };
    };

    let newPost : Post = {
      id = postId;
      authorId = caller;
      authorDisplayName;
      content;
      imageUrl;
      timestamp = getCurrentTime();
      likeCount = 0;
      commentCount = 0;
    };

    posts.add(postId, newPost);
  };

  public query ({ caller }) func getAllPosts() : async [Post] {
    posts.values().toArray();
  };

  public query ({ caller }) func getUserPosts(userId : UserId) : async [Post] {
    posts.values().toArray().filter(func(p) { p.authorId == userId });
  };

  // Like Functions
  public shared ({ caller }) func toggleLike(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    let existingLike = likes.values().toArray().find(func(l) { l.postId == postId and l.userId == caller });
    switch (existingLike) {
      case (?like) {
        likes.remove(like.id);
        switch (posts.get(postId)) {
          case (?post) {
            let updatedPost : Post = {
              id = post.id;
              authorId = post.authorId;
              authorDisplayName = post.authorDisplayName;
              content = post.content;
              imageUrl = post.imageUrl;
              timestamp = post.timestamp;
              likeCount = if (post.likeCount > 0) { post.likeCount - 1 } else { 0 };
              commentCount = post.commentCount;
            };
            posts.add(postId, updatedPost);
          };
          case (null) {};
        };
      };
      case (null) {
        let likeId = getNextLikeId();
        let newLike : Like = {
          id = likeId;
          postId;
          userId = caller;
          timestamp = getCurrentTime();
        };
        likes.add(likeId, newLike);
        switch (posts.get(postId)) {
          case (?post) {
            let updatedPost : Post = {
              id = post.id;
              authorId = post.authorId;
              authorDisplayName = post.authorDisplayName;
              content = post.content;
              imageUrl = post.imageUrl;
              timestamp = post.timestamp;
              likeCount = post.likeCount + 1;
              commentCount = post.commentCount;
            };
            posts.add(postId, updatedPost);
          };
          case (null) {};
        };
      };
    };
  };

  public query ({ caller }) func getPostLikes(postId : PostId) : async [Like] {
    likes.values().toArray().filter(func(l) { l.postId == postId });
  };

  // Comment Functions
  public shared ({ caller }) func addComment(postId : PostId, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can comment on posts");
    };

    let commentId = getNextCommentId();
    let authorDisplayName : Text = switch (userProfiles.get(caller)) {
      case (?profile) { profile.displayName };
      case (null) { Runtime.trap("User profile not found") };
    };

    let newComment : Comment = {
      id = commentId;
      postId;
      authorId = caller;
      authorDisplayName;
      content;
      timestamp = getCurrentTime();
    };

    comments.add(commentId, newComment);

    switch (posts.get(postId)) {
      case (?post) {
        let updatedPost : Post = {
          id = post.id;
          authorId = post.authorId;
          authorDisplayName = post.authorDisplayName;
          content = post.content;
          imageUrl = post.imageUrl;
          timestamp = post.timestamp;
          likeCount = post.likeCount;
          commentCount = post.commentCount + 1;
        };
        posts.add(postId, updatedPost);
      };
      case (null) {};
    };
  };

  public query ({ caller }) func getPostComments(postId : PostId) : async [Comment] {
    comments.values().toArray().filter(func(c) { c.postId == postId });
  };

  public query ({ caller }) func getMostCommentedPosts() : async [Post] {
    let postsArray = posts.values().toArray();
    postsArray.sort(
      func(p1, p2) {
        switch (Nat.compare(p2.commentCount, p1.commentCount)) {
          case (#equal) { Int.compare(p2.timestamp, p1.timestamp) };
          case (order) { order };
        };
      }
    );
  };

  public query ({ caller }) func getMostLikedPosts() : async [Post] {
    let postsArray = posts.values().toArray();
    postsArray.sort(
      func(p1, p2) {
        switch (Nat.compare(p2.likeCount, p1.likeCount)) {
          case (#equal) { Int.compare(p2.timestamp, p1.timestamp) };
          case (order) { order };
        };
      }
    );
  };

  // Follow Functions
  public shared ({ caller }) func followUser(targetUserId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow others");
    };

    if (caller == targetUserId) {
      Runtime.trap("You cannot follow yourself");
    };

    let currentFollowings = switch (followings.get(caller)) {
      case (?f) { f };
      case (null) { Set.empty<Principal>() };
    };

    if (currentFollowings.contains(targetUserId)) {
      Runtime.trap("Already following this user");
    };

    let updatedFollowings = Set.empty<Principal>();
    for (f in currentFollowings.values()) {
      updatedFollowings.add(f);
    };
    updatedFollowings.add(targetUserId);
    followings.add(caller, updatedFollowings);

    let currentFollowers = switch (followers.get(targetUserId)) {
      case (?f) { f };
      case (null) { Set.empty<Principal>() };
    };

    let updatedFollowers = Set.empty<Principal>();
    for (f in currentFollowers.values()) {
      updatedFollowers.add(f);
    };
    updatedFollowers.add(caller);
    followers.add(targetUserId, updatedFollowers);
  };

  public shared ({ caller }) func unfollowUser(targetUserId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow others");
    };

    if (caller == targetUserId) {
      Runtime.trap("You cannot unfollow yourself");
    };

    switch (followings.get(caller)) {
      case (?currentFollowings) {
        if (currentFollowings.contains(targetUserId)) {
          let updatedFollowings = Set.empty<Principal>();
          for (f in currentFollowings.values()) {
            updatedFollowings.add(f);
          };
          updatedFollowings.remove(targetUserId);
          followings.add(caller, updatedFollowings);

          switch (followers.get(targetUserId)) {
            case (?currentFollowers) {
              let updatedFollowers = Set.empty<Principal>();
              for (f in currentFollowers.values()) {
                updatedFollowers.add(f);
              };
              updatedFollowers.remove(caller);
              followers.add(targetUserId, updatedFollowers);
            };
            case (null) {};
          };
        } else {
          Runtime.trap("Not currently following this user");
        };
      };
      case (null) {
        Runtime.trap("Not currently following this user");
      };
    };
  };

  public query ({ caller }) func getFollowers(userId : Principal) : async [ExtendedUserProfile] {
    switch (followers.get(userId)) {
      case (?followerSet) {
        let followerIds = followerSet.toArray();
        convertToExtendedUserProfiles(caller, followerIds);
      };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getFollowings(userId : Principal) : async [ExtendedUserProfile] {
    switch (followings.get(userId)) {
      case (?followingSet) {
        let followingIds = followingSet.toArray();
        convertToExtendedUserProfiles(caller, followingIds);
      };
      case (null) { [] };
    };
  };
};
