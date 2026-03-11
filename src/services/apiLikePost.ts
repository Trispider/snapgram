import { db } from "./firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { PostWithCreator } from "@/types/collection";
import { createNotification } from "./apiNotification";

export async function likePost(
  accountId: string,
  postId: string,
  creatorId: string
) {
  try {
    const likesRef = collection(db, "Likes");
    const docRef = await addDoc(likesRef, { accountId, postId });

    await createNotification({
      type: "like-post",
      notifyTo: creatorId,
      triggerBy: accountId,
      postId,
    });

    return { id: docRef.id, accountId, postId };
  } catch (error) {
    console.error(error);
    throw new Error("Error while liking a post");
  }
}

export async function unlikePost(likesRecordId: string) {
  try {
    await deleteDoc(doc(db, "Likes", likesRecordId));
  } catch (error) {
    console.log(error);
    throw new Error("Error while unliking the post");
  }
}

export async function getLikedPostsRecord(accountId: string | undefined) {
  if (!accountId) return;

  try {
    const likesQuery = query(
      collection(db, "Likes"),
      where("accountId", "==", accountId)
    );

    const snapshot = await getDocs(likesQuery);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading liked post");
  }
}

export async function getLikedPosts(accountId: string | undefined) {
  if (!accountId) return;

  try {
    const likesQuery = query(
      collection(db, "Likes"),
      where("accountId", "==", accountId)
    );

    const likesSnap = await getDocs(likesQuery);
    const posts: PostWithCreator[] = [];

    for (const likeDoc of likesSnap.docs) {
      const postId = likeDoc.data().postId;
      const postRef = doc(db, "Posts", postId);
      const postSnap = await getDoc(postRef);

      if (!postSnap.exists()) continue;

      const postData = postSnap.data();
      const creatorRef = doc(db, "Accounts", postData.creator);
      const creatorSnap = await getDoc(creatorRef);

      posts.push({
        id: postSnap.id,
        ...postData,
        creator: { id: creatorSnap.id, ...creatorSnap.data() },
      } as PostWithCreator);
    }

    return posts;
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading liked post");
  }
}

export async function getLikesCountByPostId(postId: string) {
  try {
    const likesQuery = query(
      collection(db, "Likes"),
      where("postId", "==", postId)
    );

    const snapshot = await getDocs(likesQuery);
    return snapshot.size;
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading likes count");
  }
}