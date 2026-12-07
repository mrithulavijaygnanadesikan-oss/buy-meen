/**
 * Path of a file in public/, prefixed with the site's base path, so images also load when the site
 * is served from a sub-folder (GitHub Pages serves it from /buy-meen/).
 */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')
