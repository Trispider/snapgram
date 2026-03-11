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
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { ExtendedNotification, NotificationsType } from "@/types/collection";

export async function createNotification({
  type,
  notifyTo,
  triggerBy,
  postId,
}: {
  type: NotificationsType;
  notifyTo: string;
  triggerBy: string;
  postId?: string;
}) {
  if (notifyTo === triggerBy) return;

  try {
    await addDoc(collection(db, "Notifications"), {
      type,
      notifyTo,
      triggerBy,
      postId: postId ?? null,
      isRead: false,
      created_at: Timestamp.now(),
    });
  } catch (error) {
    console.log("Notification error:", error);
  }
}

export async function getAllNotificationsById(
  accountId?: string
): Promise<ExtendedNotification[]> {
  if (!accountId) throw new Error("Notifications could not be loaded");

  try {
    const notificationsQuery = query(
      collection(db, "Notifications"),
      where("notifyTo", "==", accountId),
      orderBy("created_at", "desc")
    );

    const snapshot = await getDocs(notificationsQuery);
    const notifications: ExtendedNotification[] = [];

    for (const notifDoc of snapshot.docs) {
      const data = notifDoc.data();

      const triggerRef = doc(db, "Accounts", data.triggerBy as string);
      const triggerSnap = await getDoc(triggerRef);

      let postData = null;
      if (data.postId) {
        const postRef = doc(db, "Posts", data.postId as string);
        const postSnap = await getDoc(postRef);
        if (postSnap.exists()) {
          postData = { id: postSnap.id, ...postSnap.data() };
        }
      }

      notifications.push({
        id: notifDoc.id,
        created_at: data.created_at,
        isRead: data.isRead ?? null,
        notifyTo: data.notifyTo,
        type: data.type,
        triggerBy: { id: triggerSnap.id, ...triggerSnap.data() },
        postId: postData,
      } as ExtendedNotification);
    }

    return notifications;
  } catch (error) {
    console.log(error);
    throw new Error("Notifications could not be loaded");
  }
}

export async function deleteNotification(notificationId: string) {
  try {
    await deleteDoc(doc(db, "Notifications", notificationId));
  } catch (error) {
    throw new Error("Notification could not be deleted");
  }
}