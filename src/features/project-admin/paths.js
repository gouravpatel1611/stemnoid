export const editPath = id => `/admin/projects/${encodeURIComponent(id)}`;
export const listPath = filters => `/admin/projects?${new URLSearchParams(filters)}`;
