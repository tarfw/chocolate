import { init, tx, id } from '@instantdb/core';

// Define the production schema for InstantDB
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  publish: 'published' | 'draft' | 'archived';
  pos: number;
  createdat: string;
  updatedat: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface AuthCode {
  id: string;
  email: string;
  code: string;
  expires_at: string;
  used: boolean;
  created_at: string;
}

export interface UserSession {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  created_at: string;
  last_accessed: string;
}

// Initialize InstantDB client
const INSTANT_APP_ID = import.meta.env.INSTANT_APP_ID || '';

if (!INSTANT_APP_ID) {
  console.warn('INSTANT_APP_ID environment variable is not set. Using demo mode.');
}

export const db = INSTANT_APP_ID ? init({
  appId: INSTANT_APP_ID,
}) : null;

// Check if we're in demo mode (no INSTANT_APP_ID)
export const isDemo = !INSTANT_APP_ID;

// Demo data for when InstantDB is not configured
const demoProducts: Product[] = [
  {
    id: 'demo-1',
    name: 'Premium Dark Chocolate Bar',
    description: 'Rich 85% dark chocolate crafted from single-origin cacao beans',
    price: 15.99,
    image: '/images/dark-chocolate.jpg',
    category: 'bars',
    publish: 'published',
    pos: 1,
    createdat: new Date().toISOString(),
    updatedat: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    name: 'Milk Chocolate Truffle Collection',
    description: 'Assorted milk chocolate truffles with various fillings',
    price: 24.99,
    image: '/images/truffle-collection.jpg',
    category: 'truffles',
    publish: 'published',
    pos: 2,
    createdat: new Date().toISOString(),
    updatedat: new Date().toISOString(),
  },
  {
    id: 'demo-3',
    name: 'White Chocolate Raspberry Bar',
    description: 'Creamy white chocolate with freeze-dried raspberries',
    price: 12.99,
    image: '/images/white-raspberry.jpg',
    category: 'bars',
    publish: 'published',
    pos: 3,
    createdat: new Date().toISOString(),
    updatedat: new Date().toISOString(),
  },
  {
    id: 'demo-4',
    name: 'Artisan Hot Chocolate Mix',
    description: 'Premium hot chocolate powder made from Belgian cocoa',
    price: 18.99,
    image: '/images/hot-chocolate.jpg',
    category: 'beverages',
    publish: 'published',
    pos: 4,
    createdat: new Date().toISOString(),
    updatedat: new Date().toISOString(),
  }
];

// Helper functions for products
export async function getProducts(limit = 50, offset = 0): Promise<Product[]> {
  if (isDemo || !db) {
    // Return demo data with pagination
    const start = offset;
    const end = offset + limit;
    return demoProducts.slice(start, end);
  }

  try {
    // For production InstantDB, you would implement real queries here
    // This is a placeholder for when you have your InstantDB app configured
    console.log('Production InstantDB would query products here');
    return demoProducts.slice(offset, offset + limit);
  } catch (error) {
    console.error('Error fetching products from InstantDB:', error);
    return demoProducts.slice(offset, offset + limit);
  }
}

export async function getProductById(productId: string): Promise<Product | null> {
  if (isDemo || !db) {
    return demoProducts.find(p => p.id === productId) || null;
  }

  try {
    console.log('Production InstantDB would query product by ID here:', productId);
    return demoProducts.find(p => p.id === productId) || null;
  } catch (error) {
    console.error('Error fetching product by ID from InstantDB:', error);
    return demoProducts.find(p => p.id === productId) || null;
  }
}

export async function getProductCount(): Promise<number> {
  if (isDemo || !db) {
    return demoProducts.length;
  }

  try {
    console.log('Production InstantDB would count products here');
    return demoProducts.length;
  } catch (error) {
    console.error('Error counting products from InstantDB:', error);
    return demoProducts.length;
  }
}

export async function getAllProducts(limit = 100, offset = 0): Promise<Product[]> {
  return getProducts(limit, offset);
}

export async function getPublishedProducts(limit = 50, offset = 0): Promise<Product[]> {
  return getProducts(limit, offset);
}

// Helper functions for authentication
export async function createUser(email: string, name?: string): Promise<User> {
  const user: User = {
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    name,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (isDemo || !db) {
    console.log('Demo mode: Would create user:', user);
    return user;
  }

  try {
    // In production, implement real InstantDB user creation
    console.log('Production InstantDB would create user here:', user);
    return user;
  } catch (error) {
    console.error('Error creating user in InstantDB:', error);
    throw error;
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  if (isDemo || !db) {
    // Return a demo user for testing
    return {
      id: 'demo-user-1',
      email: email.toLowerCase(),
      name: 'Demo User',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  try {
    // In production, implement real InstantDB user lookup
    console.log('Production InstantDB would find user by email here:', email);
    return {
      id: 'prod-user-1',
      email: email.toLowerCase(),
      name: 'Production User',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error fetching user by email from InstantDB:', error);
    return null;
  }
}

export async function getUserById(userId: string): Promise<User | null> {
  if (isDemo || !db) {
    return {
      id: userId,
      email: 'demo@example.com',
      name: 'Demo User',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  try {
    // In production, implement real InstantDB user lookup by ID
    console.log('Production InstantDB would find user by ID here:', userId);
    return {
      id: userId,
      email: 'prod@example.com',
      name: 'Production User',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error fetching user by ID from InstantDB:', error);
    return null;
  }
}

export async function updateUserLastLogin(userId: string): Promise<void> {
  if (isDemo || !db) {
    console.log('Demo mode: Would update last login for user:', userId);
    return;
  }

  try {
    // In production, implement real InstantDB user update
    console.log('Production InstantDB would update last login here:', userId);
  } catch (error) {
    console.error('Error updating user last login in InstantDB:', error);
  }
}

// Auth code management
export async function createAuthCode(email: string): Promise<AuthCode> {
  // Generate a 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const authCode: AuthCode = {
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    code: code,
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
    used: false,
    created_at: new Date().toISOString(),
  };

  if (isDemo || !db) {
    console.log('Demo mode: Generated auth code:', authCode);
    return authCode;
  }

  try {
    // In production, implement real InstantDB auth code creation
    console.log('Production InstantDB would create auth code here:', authCode);
    return authCode;
  } catch (error) {
    console.error('Error creating auth code in InstantDB:', error);
    throw error;
  }
}

export async function verifyAuthCode(email: string, code: string): Promise<boolean> {
  if (isDemo || !db) {
    // In demo mode, accept any 6-digit code
    return code.length === 6 && /^\d+$/.test(code);
  }

  try {
    // In production, implement real InstantDB auth code verification
    console.log('Production InstantDB would verify auth code here:', email, code);
    return code.length === 6 && /^\d+$/.test(code);
  } catch (error) {
    console.error('Error verifying auth code in InstantDB:', error);
    return false;
  }
}

// Session management
export async function createSession(userId: string): Promise<UserSession> {
  const session: UserSession = {
    id: crypto.randomUUID(),
    user_id: userId,
    token: crypto.randomUUID(),
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    created_at: new Date().toISOString(),
    last_accessed: new Date().toISOString(),
  };

  if (isDemo || !db) {
    console.log('Demo mode: Would create session:', session);
    return session;
  }

  try {
    // In production, implement real InstantDB session creation
    console.log('Production InstantDB would create session here:', session);
    return session;
  } catch (error) {
    console.error('Error creating session in InstantDB:', error);
    throw error;
  }
}

export async function getSessionByToken(token: string): Promise<UserSession | null> {
  if (isDemo || !db) {
    // Return a demo session
    return {
      id: 'demo-session',
      user_id: 'demo-user-1',
      token: token,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      last_accessed: new Date().toISOString(),
    };
  }

  try {
    // In production, implement real InstantDB session lookup
    console.log('Production InstantDB would find session by token here:', token);
    return {
      id: 'prod-session',
      user_id: 'prod-user-1',
      token: token,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      last_accessed: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error fetching session by token from InstantDB:', error);
    return null;
  }
}

export async function deleteSession(token: string): Promise<void> {
  if (isDemo || !db) {
    console.log('Demo mode: Would delete session:', token);
    return;
  }

  try {
    // In production, implement real InstantDB session deletion
    console.log('Production InstantDB would delete session here:', token);
  } catch (error) {
    console.error('Error deleting session from InstantDB:', error);
  }
}

export async function cleanupExpiredSessions(): Promise<void> {
  if (isDemo || !db) return;

  try {
    // In production, implement real InstantDB session cleanup
    console.log('Production InstantDB would cleanup expired sessions here');
  } catch (error) {
    console.error('Error cleaning up expired sessions:', error);
  }
}