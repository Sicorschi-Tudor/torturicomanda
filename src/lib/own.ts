/** Caută într-un dicționar doar cheile lui, nu și cele moștenite („constructor”, „__proto__”). */
export const own = <T,>(dict: Record<string, T>, key: unknown): T | undefined =>
  typeof key === 'string' && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : undefined
