/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                 ██        ██                     ▄▄
 *                                 ▀▀        ▀▀                     ██
 *                               ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                 ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                 ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                 ██        ██               ▀██▄▄███  ▀██▄▄▄▄█    ████
 *                                 ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                              ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * █████████████████████████████████████████████████ #shared/auth.d.ts █████████████████████████████████████████████████
 *
 * Type augmentation for the user session used by nuxt-auth-utils.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

/**
 * A type wrapper for Nuxt auth utils typings
 * @global
 * @module
 * @see {https://github.com/atinux/nuxt-auth-utils#typescript}
 */
declare module '#auth-utils' {
  /**
   * An interface representing the authenticated Google user, as persisted in the session cookie
   * @global
   * @interface
   */
  interface User {
    /* The email returned by Google for this account */
    email: string;

    /* The user's display name from their Google profile */
    name: string;

    /* The user's Avatar URL from their Google profile, if present */
    picture?: string;

    /* The user's stable Google subject identifier (OIDC `sub`) */
    sub: string;
  }

  /**
   * An interface representing the server-only evidence retained from Google sign-in
   * @global
   * @interface
   */
  interface SecureSessionData {
    /* Whether Google explicitly verified this session's email address */
    googleEmailVerified?: boolean;
  }

  /**
   * An interface representing the top-level session payload, as persisted in the session cookie
   * @global
   * @interface
   */
  interface UserSession {
    /* A UI hint set when the signed-in email was verified and allow-listed at sign-in */
    isAdmin: boolean;

    /* The Unix epoch (ms) at which the session was established. */
    loggedInAt: number;
  }
}

export {};
