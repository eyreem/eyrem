declare namespace Cloudflare {
  interface Env {
    /** Only in tests: the steps that build the database. */
    MIGRATIONS: import('cloudflare:test').D1Migration[];
  }
}
