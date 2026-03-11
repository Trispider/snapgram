import { INewPost, IUpdatePost } from "@/types";
import { db, storage } from "./firebase";
import { AccountType, PostType, PostWithCreator } from "@/types/collection";
import { POSTS_PER_QUERY } from "@/constants";
import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  where,
  Timestamp,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

// ─── Helper ───────────────────────────────────────────────────────────────────

async function resolvePostWithCreator(
  postId: string,
  postData: Omit<PostType, "id">
): Promise<PostWithCreator> {
  const creatorRef = doc(db, "Accounts", postData.creator);
  const creatorSnap = await getDoc(creatorRef);

  return {
    id: postId,
    caption: postData.caption,
    created_at: postData.created_at,
    imageUrl: postData.imageUrl,
    location: postData.location,
    tags: postData.tags,
    creator: { id: creatorSnap.id, ...creatorSnap.data() } as AccountType,
  };
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createPost(post: INewPost) {
  try {
    const imageName = `${Math.random()}-${post.file[0].name}`.replaceAll("/", "");
    const storageRef = ref(storage, `post-images/${imageName}`);

    await uploadBytes(storageRef, post.file[0]);
    const imageUrl = await getDownloadURL(storageRef);

    const newPost = {
      imageUrl,
      creator: post.accountId,
      caption: post.caption,
      location: post.location ?? "",
      tags: post.tags?.replace(/ /g, "").split(",") || [],
      created_at: Timestamp.now(),
    };

    const postsRef = collection(db, "Posts");
    const docRef = await addDoc(postsRef, newPost);

    return { id: docRef.id, ...newPost };
  } catch (error) {
    console.error(error);
    throw new Error((error as Error).message);
  }
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getPosts(_pageParam: number) {
  try {
    const postsQuery = query(
      collection(db, "Posts"),
      orderBy("created_at", "desc"),
      limit(POSTS_PER_QUERY + 1)
    );

    const snapshot = await getDocs(postsQuery);
    const posts: PostWithCreator[] = [];

    for (const postDoc of snapshot.docs) {
      posts.push(
        await resolvePostWithCreator(
          postDoc.id,
          postDoc.data() as Omit<PostType, "id">
        )
      );
    }

    return posts;
  } catch (error) {
    console.error(error);
    throw new Error("Posts could not be loaded");
  }
}

export async function getFollowingPosts(
  _pageParam: number,
  followings?: (string | undefined)[]
) {
  try {
    if (!followings || followings.length === 0) return [];

    const validFollowings = followings.filter(Boolean) as string[];

    const postsQuery = query(
      collection(db, "Posts"),
      where("creator", "in", validFollowings),
      orderBy("created_at", "desc"),
      limit(POSTS_PER_QUERY)
    );

    const snapshot = await getDocs(postsQuery);
    const posts: PostWithCreator[] = [];

    for (const postDoc of snapshot.docs) {
      posts.push(
        await resolvePostWithCreator(
          postDoc.id,
          postDoc.data() as Omit<PostType, "id">
        )
      );
    }

    return posts;
  } catch (error) {
    console.error(error);
    throw new Error("Posts could not be loaded");
  }
}

export async function getCreatedPostsByAccountId(accountId: string) {
  if (!accountId) throw new Error("Posts could not be loaded");

  try {
    const postsQuery = query(
      collection(db, "Posts"),
      where("creator", "==", accountId),
      orderBy("created_at", "desc")
    );

    const snapshot = await getDocs(postsQuery);
    const posts: PostWithCreator[] = [];

    for (const postDoc of snapshot.docs) {
      posts.push(
        await resolvePostWithCreator(
          postDoc.id,
          postDoc.data() as Omit<PostType, "id">
        )
      );
    }

    return { posts, count: posts.length };
  } catch (error) {
    console.error(error);
    throw new Error("Posts could not be loaded");
  }
}

export async function getSearchPosts(searchValue: string) {
  try {
    // Firebase doesn't support full-text search — fetch recent and filter in memory
    const postsQuery = query(
      collection(db, "Posts"),
      orderBy("created_at", "desc"),
      limit(100)
    );

    const snapshot = await getDocs(postsQuery);
    const posts: PostWithCreator[] = [];

    for (const postDoc of snapshot.docs) {
      const postData = postDoc.data() as Omit<PostType, "id">;

      if (postData.caption.toLowerCase().includes(searchValue.toLowerCase())) {
        posts.push(await resolvePostWithCreator(postDoc.id, postData));
      }

      if (posts.length >= 18) break;
    }

    return posts;
  } catch (error) {
    console.error(error);
    throw new Error("Posts could not be loaded");
  }
}

export async function getPostById(postId: string | undefined) {
  if (!postId) throw new Error("Post could not be loaded");

  try {
    const postRef = doc(db, "Posts", postId);
    const postSnap = await getDoc(postRef);

    if (!postSnap.exists()) throw new Error("Post not found");

    return resolvePostWithCreator(
      postSnap.id,
      postSnap.data() as Omit<PostType, "id">
    );
  } catch (error) {
    console.error(error);
    throw new Error("Post could not be loaded");
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updatePost(post: IUpdatePost) {
  const hasFileToUpdate = post.file.length > 0;
  let imageUrl = post.imageUrl;

  try {
    if (hasFileToUpdate) {
      const imageName = `${Math.random()}-${post.file[0].name}`.replaceAll("/", "");
      const storageRef = ref(storage, `post-images/${imageName}`);
      await uploadBytes(storageRef, post.file[0]);
      imageUrl = await getDownloadURL(storageRef);
    }

    const postRef = doc(db, "Posts", post.postId);
    const updatedPost = {
      imageUrl,
      caption: post.caption,
      location: post.location ?? "",
      tags: post.tags?.replace(/ /g, "").split(",") || [],
    };

    await updateDoc(postRef, updatedPost);

    return updatedPost;
  } catch (error) {
    console.log(error);
    throw new Error("Post could not be updated");
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deletePost(postId: string, imageUrl: string) {
  if (!postId) throw new Error("Post could not be deleted");

  try {
    await deleteDoc(doc(db, "Posts", postId));

    try {
      const imagePathName = imageUrl.split("/").slice(-1)[0];
      const storageRef = ref(storage, `post-images/${imagePathName}`);
      await deleteObject(storageRef);
    } catch (storageError) {
      console.log("Image deletion skipped:", storageError);
    }
  } catch (error) {
    console.log(error);
    throw new Error("Post could not be deleted");
  }
}