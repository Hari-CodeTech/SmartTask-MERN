/**
 * Escape user-provided search strings before building MongoDB RegExp queries.
 */
const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { escapeRegex };
