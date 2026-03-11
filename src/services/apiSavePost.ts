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
import { AccountType, PostType, PostWithCreator } from "@/types/collection";

export async function savePost(accountId: string, postId: string) {
  try {
    const savedRef = collection(db, "SavedPosts");
    const docRef = await addDoc(savedRef, { accountId, postId });

    return [{ id: docRef.id, accountId, postId }];
  } catch (error) {
    console.error(error);
    throw new Error("Error while saving a post");
  }
}

export async function removeSavedPost(savedRecordId: string) {
  try {
    await deleteDoc(doc(db, "SavedPosts", savedRecordId));
  } catch (error) {
    console.log(error);
    throw new Error("Error while removing the saved post");
  }
}

export async function getSavedPostRecordOfCurrentAccount(
  accountId: string | undefined
) {
  if (!accountId) return;

  try {
    const savedQuery = query(
      collection(db, "SavedPosts"),
      where("accountId", "==", accountId)
    );

    const snapshot = await getDocs(savedQuery);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading saved post");
  }
}

export async function getSavedPostOfCurrentAccount(
  accountId: string | undefined
): Promise<PostWithCreator[] | undefined> {
  if (!accountId) return;

  try {
    const savedQuery = query(
      collection(db, "SavedPosts"),
      where("accountId", "==", accountId)
    );

    const savedSnap = await getDocs(savedQuery);
    const posts: PostWithCreator[] = [];

    for (const savedDoc of savedSnap.docs) {
      const postId = savedDoc.data().postId as string;
      const postRef = doc(db, "Posts", postId);
      const postSnap = await getDoc(postRef);

      if (!postSnap.exists()) continue;

      const postData = postSnap.data() as Omit<PostType, "id">;
      const creatorRef = doc(db, "Accounts", postData.creator);
      const creatorSnap = await getDoc(creatorRef);

      posts.push({
        id: postSnap.id,
        caption: postData.caption,
        created_at: postData.created_at,
        imageUrl: postData.imageUrl,
        location: postData.location,
        tags: postData.tags,
        creator: { id: creatorSnap.id, ...creatorSnap.data() } as AccountType,
      });
    }

    return posts;
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading saved post");
  }
}