// ─── Base document types (mirrors Firestore document shapes) ─────────────────

export type AccountType = {
  id: string;
  accountId: string;       // Firebase Auth UID
  bio: string | null;
  created_at: string;
  email: string;
  name: string | null;
  profileImgName: string | null;
  profileUrl: string | null;
  username: string | null;
};

export type PostType = {
  id: string;
  caption: string;
  created_at: string;
  creator: string;          // Firestore doc ID of the account
  imageUrl: string | null;
  location: string | null;
  tags: string[];
};

export type PostRecord = {
  id: string;
  accountId: string | null;
  created_at: string;
  postId: string | null;
};

export type FollowRecord = {
  id: string;
  created_at: string;
  followedById: string | null;
  followToId: string | null;
};

export type CommentType = {
  id: string;
  authorId: string | null;
  commentText: string | null;
  created_at: string;
  postId: string | null;
};

export type NotificationsType = "like-post" | "comment-post" | "follow";

export type Notifications = {
  id: string;
  created_at: string;
  isRead: boolean | null;
  notifyTo: string;
  postId: string | null;
  triggerBy: string;
  type: NotificationsType;
};

// ─── Joined / expanded types ──────────────────────────────────────────────────

export interface PostWithCreator extends Omit<PostType, "creator"> {
  creator: AccountType;
}

export interface CommentWithAuthor extends Omit<CommentType, "authorId"> {
  authorId: AccountType;
}

export interface ExtendedNotification
  extends Omit<Notifications, "triggerBy" | "postId"> {
  triggerBy: AccountType;
  postId: PostType | null;
}

export interface SavedPost {
  postId: PostWithCreator;
}

export interface LikedPost {
  postId: PostWithCreator;
}