import { eq } from 'drizzle-orm';
import { db } from './db';
import { users, posts, type NewUser, type NewPost } from './schema';

// User queries
export async function createUser(userData: NewUser) {
  const result = await db.insert(users).values(userData).returning();
  return result[0];
}

export async function getUserById(id: number) {
  const result = await db.select().from(users).where(eq(users.id, id));
  return result[0];
}

export async function getUserByEmail(email: string) {
  const result = await db.select().from(users).where(eq(users.email, email));
  return result[0];
}

export async function getAllUsers() {
  return await db.select().from(users);
}

// Post queries
export async function createPost(postData: NewPost) {
  const result = await db.insert(posts).values(postData).returning();
  return result[0];
}

export async function getPostById(id: number) {
  const result = await db.select().from(posts).where(eq(posts.id, id));
  return result[0];
}

export async function getAllPosts() {
  return await db.select().from(posts);
}

export async function getPostsByAuthor(authorId: number) {
  return await db.select().from(posts).where(eq(posts.authorId, authorId));
}
