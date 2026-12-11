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
 * ████████████████████████████████████████ #server/routes/auth/callback.get.ts ████████████████████████████████████████
 *
 * Google sign-in and callback route. Binds the authorization response to the initiating browser.
 *
 * ─── USAGE ───────────────────────────────────────────────────────────────────────────────────────────────────────────
 *
 * GET /auth/callback
 *
 * The same route starts authorization and handles the callback registered with Google.
 *
 * ─── AUTH ────────────────────────────────────────────────────────────────────────────────────────────────────────────
 *
 *   • Public sign-in entry point. The callback must match the state from the initiating browser.
 *
 * ─── QUERY ───────────────────────────────────────────────────────────────────────────────────────────────────────────
 *
 *   • code
 *     - Description: Authorization code returned by Google
 *     - Type: string
 *     - Required: false
 *   • error
 *     - Description: Google OAuth error code returned instead of an authorization code
 *     - Type: string
 *     - Required: false
 *   • state
 *     - Description: Random value returned with the authorization result
 *     - Type: string
 *     - Required: false
 *
 * ─── RETURNS ─────────────────────────────────────────────────────────────────────────────────────────────────────────
 *
 *   • Redirects to Google to begin sign-in, to / after sign-in, or to /?auth=error if the callback fails.
 *
 * ─── SIDE EFFECTS ────────────────────────────────────────────────────────────────────────────────────────────────────
 *
 *   • Sets a short-lived sealed OAuth cookie at sign-in and clears it after a matching callback.
 *   • Replaces the user session after a valid exchange and retains explicit email verification server-side.
 *
 * ─── SEE ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
 *
 *   • https://github.com/atinux/nuxt-auth-utils#oauth-event-handlers
 *   • https://developers.google.com/identity/openid-connect/openid-connect
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { randomBytes } from 'node:crypto';

import type { H3Event, SessionManager } from 'h3';
import { defineEventHandler, getQuery, sendRedirect, setResponseHeader } from 'h3';

import type { IGoogleOAuthState, IGoogleUser } from '#utils/auth';
import { isAdminEmail, resolveRedirectURL, useGoogleOAuthSession } from '#utils/auth';

/**
 * Runs the Google OIDC login + callback flow: redirects to Google, then exchanges the returned code and seals the
 * user session. The inner OAuth handler is built per request so `redirectURL` can be resolved from the live
 * request/runtime; defineOAuthGoogleEventHandler reads `config.redirectURL` before falling back to its own derivation
 * @public
 * @default
 * @function
 * @param event - The incoming request event
 * @returns A redirect: to Google's consent screen, to / after a successful login, or to /?auth=error on failure
 */
export default defineEventHandler(async (event: H3Event): Promise<void> => {
  setResponseHeader(event, 'Cache-Control', 'no-store');
  const { code, error, state }: { code?: unknown; error?: unknown; state?: unknown } = getQuery(event);
  const isCallback: boolean = code !== undefined || error !== undefined || state !== undefined;
  const oauthSession: SessionManager<IGoogleOAuthState> = await useGoogleOAuthSession(event);
  let authorizationState: string | undefined;
  if (isCallback) {
    // A stale callback must leave the current authorization attempt intact.
    const expected: string | undefined = oauthSession.data.state;
    if (typeof state !== 'string' || !expected || state !== expected) {
      return sendRedirect(event, '/?auth=error');
    }

    // Consume matching state before any exchange, including callbacks reporting denied consent.
    await oauthSession.clear();
    if (typeof code !== 'string' || !code || error) {
      return sendRedirect(event, '/?auth=error');
    }
  } else {
    // Send our own random state through the provider helper and keep a sealed copy in this browser.
    authorizationState = randomBytes(32).toString('base64url');
    await oauthSession.update({ state: authorizationState });
  }

  // The installed Google helper accepts authorization parameters but does not send a PKCE verifier at exchange.
  return defineOAuthGoogleEventHandler({
    config: {
      authorizationParams: authorizationState ? { state: authorizationState } : {},
      // Read the bare Vercel env vars at request time so they resolve at runtime in every
      // environment, rather than being baked into the build via runtimeConfig. Falls through to
      // nuxt-auth-utils' own NUXT_OAUTH_GOOGLE_* resolution if these are unset.
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID,
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
      // Request a proper OIDC grant: `openid` yields an id_token alongside the email/profile claims.
      scope: ['openid', 'email', 'profile'],
      // Pin the callback to the real public origin behind Vercel's proxy (see resolveRedirectURL).
      redirectURL: resolveRedirectURL(event),
    },

    /**
     * Handles a successful OAuth exchange; narrows the Google profile, seals the user session with the trimmed
     * fields and the resolved admin flag, then redirects home
     * @param event - The incoming request event
     * @param oauth - The OAuth result; `user` is the raw Google OIDC userinfo payload
     * @returns A redirect to the app root
     */
    async onSuccess(event: H3Event, oauth: { user: unknown }): Promise<void> {
      // Narrow the untyped user payload to the OIDC fields we consume
      const profile: IGoogleUser = oauth.user as IGoogleUser;

      await replaceUserSession(event, {
        user: {
          email: profile.email,
          name: profile.name,
          picture: profile.picture,
          sub: profile.sub,
        },
        isAdmin: profile.email_verified === true && isAdminEmail(profile.email),
        loggedInAt: Date.now(),
        secure: { googleEmailVerified: profile.email_verified === true },
      });

      return sendRedirect(event, '/');
    },

    /**
     * Handles a failed OAuth exchange (denied consent, bad config, etc.); logs the error and bounces home with a flag
     * @param event - The incoming request event
     * @param error - The error thrown by the OAuth exchange
     * @returns A redirect to the app root with an auth-error flag
     */
    onError(event: H3Event, error: unknown): Promise<void> {
      console.error('[auth] Google OAuth error:', error);
      return sendRedirect(event, '/?auth=error');
    },
  })(event);
});
