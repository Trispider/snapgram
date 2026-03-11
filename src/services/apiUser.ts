import { INewUser } from "@/types";
import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export async function signup({ username, name, email, password }: INewUser) {
  // Create Firebase Auth user
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  const accountId = user.uid;

  // Create matching Accounts document
  const accountsRef = collection(db, "Accounts");
  const docRef = await addDoc(accountsRef, {
    email,
    name,
    username,
    accountId,
    bio: "",
    profileUrl: "",
    profileImgName: "",
  });

  const account = { id: docRef.id, email, name, username, accountId };
  return { data: { user }, account };
}

export async function signin({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  // Fetch the matching Accounts document
  const accountQuery = query(
    collection(db, "Accounts"),
    where("accountId", "==", user.uid)
  );
  const accountSnap = await getDocs(accountQuery);

  if (accountSnap.empty) throw new Error("Account not found");

  const accountDoc = accountSnap.docs[0];
  const account = { id: accountDoc.id, ...accountDoc.data() };

  return { data: { user }, account };
}

export async function getCurrentUser(): Promise<Record<string, unknown> | null> {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        unsubscribe();

        if (!user) {
          resolve(null);
          return;
        }

        try {
          const accountQuery = query(
            collection(db, "Accounts"),
            where("accountId", "==", user.uid)
          );
          const accountSnap = await getDocs(accountQuery);

          if (accountSnap.empty) {
            resolve(null);
            return;
          }

          const accountDoc = accountSnap.docs[0];
          resolve({ id: accountDoc.id, ...accountDoc.data() });
        } catch (error) {
          reject(new Error((error as Error).message));
        }
      },
      reject
    );
  });
}

export async function signout() {
  await signOut(auth);
}