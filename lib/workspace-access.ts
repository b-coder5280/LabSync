import 'server-only';
import { isCloudOperationsPreview } from './operations-server';

const productionOrigin = 'https://labsync-pink.vercel.app';

export function workspaceHref(path: '/dashboard' | '/account-deletion') {
  if (process.env.VERCEL_ENV === 'preview' && !isCloudOperationsPreview()) {
    return productionOrigin + path;
  }
  return path;
}
