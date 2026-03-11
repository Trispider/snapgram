import { IUpdateUser } from "@/types";
import { auth, db, storage } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { onAuthStateChanged } from "firebase/auth";

export async function getAccount(accountId?: number | string) {
  if (accountId) {
    const accountRef = doc(db, "Accounts", String(accountId));
    const accountSnap = await getDoc(accountRef);

    if (!accountSnap.exists()) throw new Error("Account not found");

    return { id: accountSnap.id, ...accountSnap.data() };
  }

  // No accountId — return currently signed-in user's account
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        unsubscribe();

        if (!user) {
          reject(new Error("User not authenticated"));
          return;
        }

        try {
          const accountQuery = query(
            collection(db, "Accounts"),
            where("accountId", "==", user.uid)
          );
          const accountSnap = await getDocs(accountQuery);

          if (accountSnap.empty) throw new Error("Account not found");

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

export async function getAccounts(currentAccountId?: number | string) {
  if (!currentAccountId) throw new Error("Account could not be loaded");

  try {
    const accountsSnap = await getDocs(collection(db, "Accounts"));

    const accounts = accountsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      // Exclude the current user (compare as strings since Firestore IDs are strings)
      .filter((acc) => acc.id !== String(currentAccountId))
      .slice(0, 20);

    return accounts;
  } catch (error) {
    console.log(error);
    throw new Error("Account could not be loaded");
  }
}

export async function updateProfile(profile: IUpdateUser) {
  const hasFileToUpdate = profile.file.length > 0;

  let imageUrl = profile.imageUrl;
  let imageName: string | undefined;

  try {
    if (hasFileToUpdate) {
      imageName = `${Math.random()}-${profile.file[0].name}`.replaceAll(
        "/",
        ""
      );
      const storageRef = ref(storage, `profile-images/${imageName}`);

      await uploadBytes(storageRef, profile.file[0]);
      imageUrl = await getDownloadURL(storageRef);
    }

    const accountRef = doc(db, "Accounts", String(profile.accountId));

    const updatedProfile = {
      username: profile.username,
      name: profile.name,
      bio: profile.bio,
      profileUrl: imageUrl,
      ...(imageName && { profileImgName: imageName }),
    };

    await updateDoc(accountRef, updatedProfile);

    return updatedProfile;
  } catch (error) {
    console.log(error);
    throw new Error("Profile could not be updated");
  }
}