/* Episodes Wilhelm has listened to, newest first.
 *
 * This list is separate from the reviewed episodes on each show page.
 * Do not copy a reviewed episode here unless it was also logged as played.
 *
 * To add one, append an object:
 *   { show: "Show name", title: "Episode title", date: "2026-12-23" }
 * date is the day listened, as YYYY-MM-DD. Omit date rather than invent one.
 * Leave the array empty until there is a real listen to record.
 */
window.PODCASTS_RECENT = [];
