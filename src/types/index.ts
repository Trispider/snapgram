export type INewUser = {
  name: string;
  email: string;
  username: string;
  password: string;
};

export type INavLink = {
  imgURL: string;
  route: string;
  label: string;
};

export type INewPost = {
  accountId: string;   // Firebase doc ID is always a string
  caption: string;
  file: File[];
  location?: string;
  tags?: string;
};

export type IUpdatePost = {
  postId: string;      // Firebase doc ID is always a string
  caption: string;
  imageUrl: string | null;
  file: File[];
  location?: string;
  tags?: string;
};

export type IUpdateUser = {
  accountId: string;   // Firebase doc ID is always a string
  username: string;
  name: string;
  bio: string;
  imageUrl?: string | null;
  file: File[];
};

export type INewComment = {
  authorId: string;    // Firebase doc ID is always a string
  postId: string;      // Firebase doc ID is always a string
  commentText: string;
};

export type IUpdateComment = {
  commentId: string;   // Firebase doc ID is always a string
  commentText: string;
};