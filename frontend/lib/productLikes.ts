/**
 * Utility functions for managing product likes in local storage
 */

const LIKES_KEY = 'product_likes';

export interface ProductLike {
  productId: string;
  likedAt: string;
}

/**
 * Get all liked products from local storage
 */
export function getLikedProducts(): ProductLike[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const likes = localStorage.getItem(LIKES_KEY);
    return likes ? JSON.parse(likes) : [];
  } catch (error) {
    console.error('Error reading likes from localStorage:', error);
    return [];
  }
}

/**
 * Check if a product is liked
 */
export function isProductLiked(productId: string): boolean {
  const likes = getLikedProducts();
  return likes.some(like => like.productId === productId);
}

/**
 * Add a product to likes
 */
export function likeProduct(productId: string): void {
  const likes = getLikedProducts();
  
  if (!isProductLiked(productId)) {
    likes.push({
      productId,
      likedAt: new Date().toISOString(),
    });
    
    localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
  }
}

/**
 * Remove a product from likes
 */
export function unlikeProduct(productId: string): void {
  const likes = getLikedProducts();
  const filtered = likes.filter(like => like.productId !== productId);
  
  localStorage.setItem(LIKES_KEY, JSON.stringify(filtered));
}

/**
 * Toggle product like status
 */
export function toggleProductLike(productId: string): boolean {
  const isLiked = isProductLiked(productId);
  
  if (isLiked) {
    unlikeProduct(productId);
  } else {
    likeProduct(productId);
  }
  
  return !isLiked; // Return new state
}

