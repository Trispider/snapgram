import { db } from "./firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { createNotification } from "./apiNotification";

export async function followAccount(
  followToId: string,
  followedById: string
) {
  if (followToId === followedById)
    throw new Error("You can't follow yourself");

  try {
    const followsRef = collection(db, "Follows");
    const docRef = await addDoc(followsRef, { followToId, followedById });

    await createNotification({
      type: "follow",
      notifyTo: followToId,
      triggerBy: followedById,
    });

    return { id: docRef.id, followToId, followedById };
  } catch (error) {
    console.error(error);
    throw new Error("Error while following an account");
  }
}

export async function unfollowAccount(followsRecordId: string) {
  try {
    await deleteDoc(doc(db, "Follows", followsRecordId));
  } catch (error) {
    console.log(error);
    throw new Error("Error while unfollowing");
  }
}

export async function getFollowingsRecord(accountId: string | undefined) {
  if (!accountId) return;

  try {
    const followingsQuery = query(
      collection(db, "Follows"),
      where("followedById", "==", accountId)
    );

    const snapshot = await getDocs(followingsQuery);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading followings");
  }
}

export async function getFollowers(accountId: string | undefined) {
  if (!accountId) return;

  try {
    const followersQuery = query(
      collection(db, "Follows"),
      where("followToId", "==", accountId)
    );

    const snapshot = await getDocs(followersQuery);
    const data = snapshot.docs.map((d) => ({
      id: d.id,
      followedById: d.data().followedById,
    }));

    return { data, count: data.length };
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading followers");
  }
}

export async function getFollowings(accountId: string | undefined) {
  if (!accountId) return;

  try {
    const followingsQuery = query(
      collection(db, "Follows"),
      where("followedById", "==", accountId)
    );

    const snapshot = await getDocs(followingsQuery);
    const data = snapshot.docs.map((d) => ({
      id: d.id,
      followToId: d.data().followToId,
    }));

    return { data, count: data.length };
  } catch (error) {
    console.log(error);
    throw new Error("Error while loading followings");
  }
}