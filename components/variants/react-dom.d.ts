// The project has no @types/react-dom; the trip finder needs only flushSync, to commit a filter change
// inside a view transition's update callback.
declare module 'react-dom' {
  export function flushSync<R>(fn: () => R): R;
}
