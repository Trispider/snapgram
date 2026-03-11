import { INewComment } from "@/types";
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
  updateDoc,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { CommentWithAuthor } from "@/types/collection";
import { createNotification } from "./apiNotification";

export async function createComment(
  comment: INewComment,
  postCreatorId: string
) {
  try {
    const commentsRef = collection(db, "Comments");
    const docRef = await addDoc(commentsRef, {
      ...comment,
      created_at: Timestamp.now(),
    });

    await createNotification({
      type: "comment-post",
      notifyTo: postCreatorId,
      triggerBy: comment.authorId,
      postId: comment.postId,
    });

    return { id: docRef.id, ...comment };
  } catch (error) {
    console.error(error);
    throw new Error("Comment could not be created");
  }
}

export async function editComment(commentId: string, commentText: string) {
  try {
    const commentRef = doc(db, "Comments", commentId);
    await updateDoc(commentRef, { commentText });

    const updated = await getDoc(commentRef);
    return { id: updated.id, ...updated.data() };
  } catch (error) {
    console.error(error);
    throw new Error("Comment could not be updated");
  }
}

export async function getCommentById(commentId: string | null) {
  if (!commentId) throw new Error("Comment could not be loaded");

  try {
    const commentRef = doc(db, "Comments", commentId);
    const commentSnap = await getDoc(commentRef);

    if (!commentSnap.exists()) throw new Error("Comment not found");

    return { id: commentSnap.id, ...commentSnap.data() };
  } catch (error) {
    console.error(error);
    throw new Error("Comment could not be loaded");
  }
}

export async function getAllCommentsAndCountByPostId(postId: string) {
  try {
    const commentsQuery = query(
      collection(db, "Comments"),
      where("postId", "==", postId),
      orderBy("created_at", "desc")
    );

    const snapshot = await getDocs(commentsQuery);
    const comments: CommentWithAuthor[] = [];

    for (const commentDoc of snapshot.docs) {
      const commentData = commentDoc.data();

      const authorRef = doc(db, "Accounts", commentData.authorId as string);
      const authorSnap = await getDoc(authorRef);

      comments.push({
        id: commentDoc.id,
        commentText: commentData.commentText ?? null,
        created_at: commentData.created_at,
        postId: commentData.postId ?? null,
        authorId: { id: authorSnap.id, ...authorSnap.data() },
      } as CommentWithAuthor);
    }

    return { data: comments, count: comments.length };
  } catch (error) {
    console.error(error);
    throw new Error("Comment could not be loaded");
  }
}

export async function deleteComment(commentId: string) {
  try {
    await deleteDoc(doc(db, "Comments", commentId));
  } catch (error) {
    console.log(error);
    throw new Error("Comments could not be deleted");
  }
}