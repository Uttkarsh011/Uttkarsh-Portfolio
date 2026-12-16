import * as adminService from '../services/adminService.js';

function handle(fn, statusCode = 200) {
  return async (req, res, next) => {
    try {
      const data = await fn(req);
      res.set('Cache-Control', 'no-store');
      res.status(statusCode).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const getMe = handle((req) => ({
  isAdmin: true,
  user: req.user,
}));

export const getOverview = handle((req) => adminService.getOverviewCounts(req.supabase));

export const getProfile = handle((req) => adminService.getAdminProfile(req.supabase));
export const updateProfile = handle((req) =>
  adminService.updateAdminProfile(req.supabase, req.body)
);

export const getResume = handle((req) => adminService.getAdminResume(req.supabase));
export const updateResume = handle((req) =>
  adminService.updateAdminResume(req.supabase, req.body)
);

export const listSiteSettings = handle((req) => adminService.listAdminSiteSettings(req.supabase));
export const updateSiteSetting = handle((req) =>
  adminService.updateAdminSiteSetting(req.supabase, req.params.key, req.body)
);

export function createCollectionHandlers(resourceKey) {
  return {
    list: handle((req) => adminService.listResource(req.supabase, resourceKey)),
    create: handle((req) => adminService.createResource(req.supabase, resourceKey, req.body), 201),
    update: handle((req) =>
      adminService.updateResource(req.supabase, resourceKey, req.params.id, req.body)
    ),
    togglePublish: handle((req) =>
      adminService.setResourcePublished(req.supabase, resourceKey, req.params.id, req.body)
    ),
    remove: handle((req) =>
      adminService.deleteResource(req.supabase, resourceKey, req.params.id)
    ),
  };
}

export const listProjectImages = handle((req) =>
  adminService.listProjectImages(req.supabase, req.params.id)
);
export const addProjectImage = handle(
  (req) => adminService.createProjectImage(req.supabase, req.params.id, req.body),
  201
);
export const removeProjectImage = handle((req) =>
  adminService.deleteProjectImage(req.supabase, req.params.id, req.params.imageId)
);
