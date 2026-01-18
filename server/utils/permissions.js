/**
 * Checks if the user is an admin or the owner of the entity.
 * @param {Object} user - The user object from req.user
 * @param {Object} entity - The entity (Track, Album, etc.) having an owner/user/author field
 * @param {string} ownerField - The name of the field storing the owner ID (default: 'owner')
 * @returns {boolean} - true if authorized
 * @throws {Error} - Throws error with 401/403 equivalent message if not authorized (handled by controller or async handler)
 */
const checkOwnerOrAdmin = (user, entity, ownerField = 'owner') => {
    if (!user) {
        throw new Error('Not authorized, no user');
    }

    if (user.role === 'admin') {
        return true;
    }

    // Handle different field names for ownership (e.g., 'author', 'user', 'owner')
    // If entity has populated owner/author, use ._id, otherwise use it directly
    const ownerId = entity[ownerField]?._id || entity[ownerField];

    if (!ownerId) {
        // If we can't find an owner field, default to safe failure unless explicitly intended otherwise
        return false;
    }

    if (ownerId.toString() === user._id.toString()) {
        return true;
    }

    return false;
};

module.exports = { checkOwnerOrAdmin };
