import { createScope } from "animejs/scope";
import type {
  Scope,
  ScopeCleanupCallback,
  ScopeParams,
} from "animejs";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type MotionAnimationSetup = (
  scope: Scope,
) => ScopeCleanupCallback | void;

// Every home animation uses this boundary; reduced motion disables it uniformly.
export function createMotionScope(
  scopeParameters: ScopeParams,
  setupAnimation: MotionAnimationSetup,
) {
  const motionMediaQueries = {
    ...scopeParameters.mediaQueries,
    reduceMotion: REDUCED_MOTION_QUERY,
  };

  return createScope({
    ...scopeParameters,
    mediaQueries: motionMediaQueries,
  }).add((scope) => {
    if (!scope || scope.matches.reduceMotion) {
      return;
    }

    return setupAnimation(scope);
  });
}
