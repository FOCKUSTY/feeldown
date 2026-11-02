import { convertToRouteModule } from '@/utils/load-module';

export const AdminRoute = convertToRouteModule(import('./admin.module'));
export default AdminRoute;
