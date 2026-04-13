import api from '../services/api';

/**
 * Resolves the full URL for an image path.
 * Handles:
 * 1. Absolute URLs (http/https)
 * 2. Relative paths from uploads (e.g., uploads/...)
 * 3. Filenames that need context (handled by specific endpoints usually)
 * 
 * @param {string} path - The image path or filename
 * @param {string} type - 'theatre' | 'request' | 'movie' | 'user' - context for relative paths
 * @param {string} [id] - Optional ID for context (e.g. requestId)
 * @returns {string} - Full usable URL
 */
export const getImageUrl = (path, type = 'default', id = null) => {
    if (!path) return "https://placehold.co/400x300?text=No+Image";

    // If it's already a full URL (e.g., generic placeholder or external)
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }

    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    const baseUrl = apiBase.replace('/api', '');

    // Normalize path separators
    const cleanPath = path.replace(/\\/g, '/');

    // Case 1: Partner Request Image (Protected) - Use specialized endpoint
    // We identify this if type is 'request' OR if the path contains 'theatre-requests' and we have an ID
    if (type === 'request' && id) {
        // Backend expects :requestId/:filename
        const filename = cleanPath.split('/').pop();
        return `${api.defaults.baseURL || import.meta.env.VITE_API_URL}/theatre-owner-request/images/${id}/${filename}`;
    }

    // Case 2: Public Image (Theatre, Movie, etc.)
    // Strategy: Find '/uploads/' in the path and serve nicely
    const uploadIndex = cleanPath.indexOf('/uploads/');
    if (uploadIndex !== -1) {
        // Extract relative path starting from /uploads/
        // e.g., "d:/project/backend/uploads/posters/img.jpg" -> "/uploads/posters/img.jpg"
        const relativePath = cleanPath.substring(uploadIndex);
        return `${baseUrl}${relativePath}`;
    }

    // Case 3: Relative path provided directly (e.g., "uploads/posters/img.jpg")
    if (cleanPath.startsWith('uploads/')) {
        return `${baseUrl}/${cleanPath}`;
    }

    // Fallback: Return original path if we can't process it, or placeholder
    return path;
};
