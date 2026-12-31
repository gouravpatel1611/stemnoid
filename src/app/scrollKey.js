// Every freshly opened page has the key "default"; use its address so it does not take another page's scroll position
export const scrollKey = location => (location.key === "default" ? location.pathname : location.key);
