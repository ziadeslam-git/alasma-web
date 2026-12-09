import { startNavigation } from '@/shared/lib/navigation/pending-navigation';

export function onRouterTransitionStart(url: string) {
  startNavigation(url);
}
