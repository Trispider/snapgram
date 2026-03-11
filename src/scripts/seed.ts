/**
 * Snapgram Firebase Seed Script
 * 
 * Run with: npx tsx src/scripts/seed.ts
 * 
 * Creates: 10 users, 30 posts, follows, likes, saves, comments, notifications
 * Uses real Unsplash image URLs (no Storage upload needed for seed data)
 */

import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  Timestamp,
} from "firebase/firestore";

type NotificationsType = "like-post" | "comment-post" | "follow";

// ── Firebase config (hardcoded for Node.js — import.meta.env doesn't work here)
const firebaseConfig = {
  apiKey: "AIzaSyDo_JGuLnt2IXqf3XNo2mq8Ib1guiKm5bs",
  authDomain: "enterprise-app-mgmt.firebaseapp.com",
  projectId: "enterprise-app-mgmt",
  storageBucket: "enterprise-app-mgmt.firebasestorage.app",
  messagingSenderId: "184126602948",
  appId: "1:184126602948:web:d54c3dfb8f0287b8641391",
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

// ── Seed data ─────────────────────────────────────────────────────────────────

const USERS = [
  { name: "Alex Rivera",    username: "alex_rivera",   email: "alex@snapgram.dev",    password: "password123", bio: "Photographer & traveler 📸✈️", profileUrl: "https://i.pravatar.cc/150?img=1" },
  { name: "Mia Chen",       username: "mia_chen",      email: "mia@snapgram.dev",     password: "password123", bio: "Design • Coffee • Code ☕", profileUrl: "https://i.pravatar.cc/150?img=5" },
  { name: "Jordan Lee",     username: "jordan_lee",    email: "jordan@snapgram.dev",  password: "password123", bio: "Fitness enthusiast 💪 | LA based", profileUrl: "https://i.pravatar.cc/150?img=8" },
  { name: "Sara Patel",     username: "sara_patel",    email: "sara@snapgram.dev",    password: "password123", bio: "Food blogger 🍜 | Recipes daily", profileUrl: "https://i.pravatar.cc/150?img=9" },
  { name: "Chris Moon",     username: "chris_moon",    email: "chris@snapgram.dev",   password: "password123", bio: "Musician 🎸 | Always recording", profileUrl: "https://i.pravatar.cc/150?img=12" },
  { name: "Priya Sharma",   username: "priya_sharma",  email: "priya@snapgram.dev",   password: "password123", bio: "Artist & illustrator 🎨", profileUrl: "https://i.pravatar.cc/150?img=16" },
  { name: "Lucas Wright",   username: "lucas_wright",  email: "lucas@snapgram.dev",   password: "password123", bio: "Surfer 🌊 | Beach life", profileUrl: "https://i.pravatar.cc/150?img=18" },
  { name: "Nadia Torres",   username: "nadia_torres",  email: "nadia@snapgram.dev",   password: "password123", bio: "Travel & lifestyle ✨", profileUrl: "https://i.pravatar.cc/150?img=20" },
  { name: "Ethan Brooks",   username: "ethan_brooks",  email: "ethan@snapgram.dev",   password: "password123", bio: "Tech & gadgets 🤖", profileUrl: "https://i.pravatar.cc/150?img=25" },
  { name: "Zoe Kim",        username: "zoe_kim",       email: "zoe@snapgram.dev",     password: "password123", bio: "Bookworm 📚 | Coffee lover", profileUrl: "https://i.pravatar.cc/150?img=47" },
];

const POST_TEMPLATES = [
  { caption: "Golden hour never disappoints 🌅", location: "Santorini, Greece", tags: ["sunset","travel","golden"], imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800" },
  { caption: "City lights and late nights ✨", location: "New York, USA", tags: ["city","nightlife","urban"], imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800" },
  { caption: "Morning hike, worth every step 🏔️", location: "Swiss Alps", tags: ["hiking","nature","mountains"], imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800" },
  { caption: "Homemade ramen hits different 🍜", location: "Tokyo, Japan", tags: ["food","ramen","cooking"], imageUrl: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800" },
  { caption: "Studio session 🎸 new track coming soon", location: "Los Angeles, USA", tags: ["music","studio","guitar"], imageUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800" },
  { caption: "Sketching away the afternoon 🎨", location: "Paris, France", tags: ["art","sketch","creative"], imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800" },
  { caption: "Perfect wave. Perfect day 🌊", location: "Bali, Indonesia", tags: ["surfing","ocean","bali"], imageUrl: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800" },
  { caption: "Exploring hidden gems in the old city 🏛️", location: "Rome, Italy", tags: ["travel","history","architecture"], imageUrl: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800" },
  { caption: "New setup. Ready to build 💻", location: "San Francisco, USA", tags: ["tech","setup","coding"], imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800" },
  { caption: "Lost in a good book ☕📚", location: "Edinburgh, Scotland", tags: ["books","coffee","cozy"], imageUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800" },
  { caption: "Flower market finds 🌸", location: "Amsterdam, Netherlands", tags: ["flowers","market","spring"], imageUrl: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=800" },
  { caption: "Training day 💪 no excuses", location: "Miami, USA", tags: ["fitness","gym","motivation"], imageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800" },
  { caption: "Desert road trip vibes 🚗", location: "Arizona, USA", tags: ["roadtrip","desert","adventure"], imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800" },
  { caption: "Breakfast done right 🥞", location: "Melbourne, Australia", tags: ["breakfast","food","cafe"], imageUrl: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800" },
  { caption: "Architecture that takes your breath away 🏙️", location: "Dubai, UAE", tags: ["architecture","dubai","design"], imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800" },
  { caption: "Autumn walks are healing 🍂", location: "Kyoto, Japan", tags: ["autumn","japan","nature"], imageUrl: "https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=800" },
  { caption: "Fresh paint on the canvas 🎨", location: "Berlin, Germany", tags: ["painting","art","process"], imageUrl: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800" },
  { caption: "Snow day ❄️ everything is quiet", location: "Quebec, Canada", tags: ["snow","winter","peaceful"], imageUrl: "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=800" },
  { caption: "Rooftop views slap 🌆", location: "Bangkok, Thailand", tags: ["rooftop","city","views"], imageUrl: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800" },
  { caption: "Plant gang growing 🌿", location: "Copenhagen, Denmark", tags: ["plants","home","green"], imageUrl: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800" },
  { caption: "Weekend farmers market haul 🧺", location: "Portland, USA", tags: ["market","organic","weekend"], imageUrl: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800" },
  { caption: "Night swim 🏊 just vibes", location: "Maldives", tags: ["swimming","night","vacation"], imageUrl: "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800" },
  { caption: "Vintage find of the century 📷", location: "London, UK", tags: ["vintage","camera","film"], imageUrl: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800" },
  { caption: "When the sky is a painting 🌌", location: "Iceland", tags: ["aurora","iceland","sky"], imageUrl: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800" },
  { caption: "Coffee shop hunting ☕", location: "Seoul, Korea", tags: ["coffee","cafe","seoul"], imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800" },
  { caption: "Ceramic class was a vibe 🏺", location: "Barcelona, Spain", tags: ["ceramic","craft","handmade"], imageUrl: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800" },
  { caption: "Festival season is HERE 🎉", location: "Coachella, USA", tags: ["festival","music","summer"], imageUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800" },
  { caption: "Lakeside cabin mornings 🌄", location: "Lake Tahoe, USA", tags: ["cabin","lake","morning"], imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800" },
  { caption: "Street art spotting 🖌️", location: "São Paulo, Brazil", tags: ["streetart","graffiti","urban"], imageUrl: "https://images.unsplash.com/photo-1533158388-350df7b74574?w=800" },
  { caption: "Sunday farmers market 🌻", location: "Vienna, Austria", tags: ["sunday","market","flowers"], imageUrl: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=800" },
];

const COMMENTS = [
  "This is absolutely stunning! 😍",
  "Goals!! 🔥🔥",
  "Where is this?? Need to visit!",
  "You have such a great eye for photography",
  "Obsessed with this 💕",
  "This made my day ☀️",
  "Incredible shot!",
  "Living my best life vicariously through your posts 😂",
  "The vibes are immaculate ✨",
  "Can't stop looking at this",
  "Wow just wow 🙌",
  "This place looks unreal",
  "Major wanderlust activated 🗺️",
  "The lighting here is perfect",
  "You always post the best content!",
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function randomSubset<T>(arr: T[], min: number, max: number): T[] {
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  return [...arr].sort(() => Math.random() - 0.5).slice(0, count);
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAgo(n: number): Timestamp {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return Timestamp.fromDate(d);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function seed() {
  console.log("🌱 Starting seed...\n");

  // 1. Create Auth users + Firestore Account docs
  const accountIds: string[] = []; // Firestore doc IDs

  for (let i = 0; i < USERS.length; i++) {
    const u = USERS[i];
    try {
      let uid: string;
      try {
        const cred = await createUserWithEmailAndPassword(auth, u.email, u.password);
        uid = cred.user.uid;
      } catch (e: any) {
        if (e.code === "auth/email-already-in-use") {
          const cred = await signInWithEmailAndPassword(auth, u.email, u.password);
          uid = cred.user.uid;
          console.log(`  ↩  User already exists: ${u.email}`);
        } else throw e;
      }

      const docRef = await addDoc(collection(db, "Accounts"), {
        accountId: uid,
        name: u.name,
        username: u.username,
        email: u.email,
        bio: u.bio,
        profileUrl: u.profileUrl,
        profileImgName: "",
        created_at: daysAgo(Math.floor(Math.random() * 60) + 10).toDate().toISOString(),
      });

      accountIds.push(docRef.id);
      console.log(`  ✅ Created account [${i + 1}/10]: ${u.username} (docId: ${docRef.id})`);
    } catch (err) {
      console.error(`  ❌ Failed to create ${u.email}:`, err);
    }
  }

  console.log(`\n📝 Creating ${POST_TEMPLATES.length} posts...\n`);

  // 2. Create posts — distribute evenly across accounts
  const postIds: string[] = [];

  for (let i = 0; i < POST_TEMPLATES.length; i++) {
    const p = POST_TEMPLATES[i];
    const creatorDocId = accountIds[i % accountIds.length];

    const docRef = await addDoc(collection(db, "Posts"), {
      caption: p.caption,
      location: p.location,
      tags: p.tags,
      imageUrl: p.imageUrl,
      creator: creatorDocId,
      created_at: daysAgo(Math.floor(Math.random() * 30)),
    });

    postIds.push(docRef.id);
    process.stdout.write(`  ✅ Post ${i + 1}/${POST_TEMPLATES.length}\r`);
  }

  console.log(`\n\n👥 Creating follows...\n`);

  // 3. Follows — each user follows 4–7 others
  for (const followedById of accountIds) {
    const others = accountIds.filter((id) => id !== followedById);
    const toFollow = randomSubset(others, 4, 7);

    for (const followToId of toFollow) {
      await addDoc(collection(db, "Follows"), {
        followedById,
        followToId,
        created_at: daysAgo(Math.floor(Math.random() * 30)),
      });
    }
  }
  console.log("  ✅ Follows created");

  console.log("\n❤️  Creating likes...\n");

  // 4. Likes — each post gets 3–8 likes from random accounts
  for (const postId of postIds) {
    const likers = randomSubset(accountIds, 3, 8);
    for (const accountId of likers) {
      await addDoc(collection(db, "Likes"), {
        postId,
        accountId,
        created_at: daysAgo(Math.floor(Math.random() * 20)),
      });
    }
  }
  console.log("  ✅ Likes created");

  console.log("\n💬 Creating comments...\n");

  // 5. Comments — each post gets 2–5 comments
  for (const postId of postIds) {
    const commenters = randomSubset(accountIds, 2, 5);
    for (const accountId of commenters) {
      await addDoc(collection(db, "Comments"), {
        postId,
        authorId: accountId,
        commentText: randomItem(COMMENTS),
        created_at: daysAgo(Math.floor(Math.random() * 15)),
      });
    }
  }
  console.log("  ✅ Comments created");

  console.log("\n🔖 Creating saved posts...\n");

  // 6. SavedPosts — each account saves 2–5 posts
  for (const accountId of accountIds) {
    const toSave = randomSubset(postIds, 2, 5);
    for (const postId of toSave) {
      await addDoc(collection(db, "SavedPosts"), {
        accountId,
        postId,
        created_at: daysAgo(Math.floor(Math.random() * 20)),
      });
    }
  }
  console.log("  ✅ Saved posts created");

  console.log("\n🔔 Creating notifications...\n");

  // 7. Notifications — like and follow notifications
  const notifTypes: NotificationsType[] = ["like-post", "follow", "comment-post"];
  for (let i = 0; i < 30; i++) {
    const triggerBy = randomItem(accountIds);
    const notifyTo  = accountIds.find((id) => id !== triggerBy) ?? accountIds[0];
    const type      = randomItem(notifTypes);
    const postId    = type !== "follow" ? randomItem(postIds) : null;

    await addDoc(collection(db, "Notifications"), {
      type,
      notifyTo,
      triggerBy,
      postId,
      isRead: Math.random() > 0.5,
      created_at: daysAgo(Math.floor(Math.random() * 10)),
    });
  }
  console.log("  ✅ Notifications created");

  console.log("\n🎉 Seed complete!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  Accounts  : ${accountIds.length}`);
  console.log(`  Posts     : ${postIds.length}`);
  console.log(`  Test login: alex@snapgram.dev / password123`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});