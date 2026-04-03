import type { backendInterface } from "./backend";
import { createActorWithConfig } from "./config";

let _backendInstance: backendInterface | null = null;
let _initPromise: Promise<backendInterface> | null = null;

export async function getBackend(): Promise<backendInterface> {
  if (_backendInstance) return _backendInstance;
  if (_initPromise) return _initPromise;
  _initPromise = createActorWithConfig().then((b) => {
    _backendInstance = b;
    return b;
  });
  return _initPromise;
}
