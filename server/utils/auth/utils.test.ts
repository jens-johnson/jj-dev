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
 * █████████████████████████████████████████ #server/utils/auth/utils.test.ts ██████████████████████████████████████████
 *
 * Exercises browser-bound Google sign-in and current admin authorization.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { getTestFileName } from '@jens-johnson/style-guide/test-utils';
import type { H3Event } from 'h3';
import { createApp, createError, defineEventHandler, getQuery, sendRedirect, toWebHandler } from 'h3';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { UserSessionRequired } from '#auth-utils';
import { symbolName } from '#shared/utils/symbol';

import { defineOAuthGoogleEventHandler as installedGoogleHandler } from '../../../node_modules/nuxt-auth-utils/dist/runtime/server/lib/oauth/google.js';
import {
  replaceUserSession as installedReplaceUserSession,
  requireUserSession as installedRequireUserSession,
} from '../../../node_modules/nuxt-auth-utils/dist/runtime/server/utils/session.js';
import callback from '../../routes/auth/callback.get';
import type { IGoogleUser } from './types';
import { requireAdmin } from './utils';

vi.mock('#imports', () => ({
  createError,
  useRuntimeConfig: (): ReturnType<typeof useRuntimeConfig> => useRuntimeConfig(),
}));

/**
 * The allowed Google account used in the OAuth and route-guard tests
 * @internal
 * @constant
 */
const ADMIN_EMAIL: string = 'admin@example.test';

/**
 * The app's redirect when Google sign-in cannot be completed
 * @internal
 * @constant
 */
const AUTH_ERROR_URL: string = '/?auth=error';

/**
 * The minimum provider handler contract exercised by the route tests
 * @internal
 * @interface
 */
interface IGoogleHandlerOptions {
  /* The application-generated state sent to the provider */
  config: { authorizationParams: { state?: string } };

  /* The route's callback after the provider verifies the authorization code */
  onSuccess: (event: H3Event, oauth: { user: IGoogleUser }) => Promise<void>;
}

/**
 * Real H3 requests through the callback route, including its cookie handling
 * @internal
 * @constant
 */
const requestOAuth: ReturnType<typeof toWebHandler> = toWebHandler(createApp().use('/auth/callback', callback));

/**
 * Stands in for Google while keeping the callback and its cookie handling real
 * @internal
 * @param emailVerified - The claim supplied by Google's userinfo response
 * @returns A spy on provider helper calls
 */
function stubGoogle(emailVerified?: boolean): ReturnType<typeof vi.fn> {
  const provider = vi.fn((options: IGoogleHandlerOptions) =>
    defineEventHandler(async (event: H3Event): Promise<void> => {
      if (!getQuery(event).code) {
        const destination: URL = new URL('https://accounts.google.com/o/oauth2/v2/auth');
        destination.searchParams.set('state', options.config.authorizationParams.state ?? '');
        return sendRedirect(event, destination.href);
      }
      return options.onSuccess(event, {
        user: {
          email: ADMIN_EMAIL,
          email_verified: emailVerified,
          name: 'Test admin',
          sub: 'test-google-subject',
        },
      });
    }),
  );
  vi.stubGlobal('defineOAuthGoogleEventHandler', provider);
  return provider;
}

/**
 * Starts a real authorization attempt and extracts its cookie and public state
 * @internal
 * @returns The browser cookie and the state sent to Google
 */
async function startOAuth(): Promise<{ cookie: string; state: string }> {
  const response: Response = await requestOAuth(new Request('https://example.test/auth/callback'));
  const destination: URL = new URL(response.headers.get('location') ?? '');
  const cookie: string =
    response.headers
      .getSetCookie()
      .find((header: string): boolean => header.startsWith('__Host-jj-google-oauth='))
      ?.split(';')[0] ?? '';
  const state: string = destination.searchParams.get('state') ?? '';

  expect(destination.hostname).toBe('accounts.google.com');
  expect(state).toMatch(/^[\w-]{43}$/u);
  expect(cookie).toMatch(/^__Host-jj-google-oauth=.+/u);
  return { cookie, state };
}

describe(getTestFileName(import.meta.url), (): void => {
  beforeEach((): void => {
    vi.stubGlobal('useRuntimeConfig', () => ({
      adminEmail: ADMIN_EMAIL,
      session: { name: 'test-auth-session', password: 'test-only-cookie-password-with-enough-characters' },
    }));
    vi.stubGlobal('replaceUserSession', vi.fn());
  });

  afterEach((): void => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  describe(symbolName(callback), (): void => {
    it('completes Google sign-in through the installed helper after rejecting a wrong state', async (): Promise<void> => {
      vi.stubEnv('NUXT_SESSION_PASSWORD', undefined);
      vi.stubEnv('GOOGLE_OAUTH_CLIENT_ID', 'test-google-client');
      vi.stubEnv('GOOGLE_OAUTH_CLIENT_SECRET', 'test-google-secret');
      vi.stubGlobal('defineOAuthGoogleEventHandler', installedGoogleHandler);
      vi.stubGlobal('replaceUserSession', installedReplaceUserSession);
      vi.stubGlobal('requireUserSession', installedRequireUserSession);
      const googleFetch = vi
        .fn<typeof $fetch>()
        .mockResolvedValueOnce({ access_token: 'test-access-token' })
        .mockResolvedValueOnce({
          email: ADMIN_EMAIL,
          email_verified: true,
          name: 'Test admin',
          sub: 'test-subject',
        });
      vi.stubGlobal('$fetch', googleFetch);

      const { cookie, state } = await startOAuth();
      const wrongState: Response = await requestOAuth(
        new Request('https://example.test/auth/callback?code=test-code&state=wrong-state', { headers: { cookie } }),
      );
      expect(wrongState.headers.get('location')).toBe(AUTH_ERROR_URL);
      expect(wrongState.headers.getSetCookie()).toEqual([]);
      expect(googleFetch).not.toHaveBeenCalled();

      const signedIn: Response = await requestOAuth(
        new Request(`https://example.test/auth/callback?code=test-code&state=${state}`, { headers: { cookie } }),
      );
      expect(signedIn.headers.get('location')).toBe('/');
      expect(googleFetch).toHaveBeenNthCalledWith(
        1,
        'https://oauth2.googleapis.com/token',
        expect.objectContaining({ method: 'POST', body: expect.stringContaining('code=test-code') }),
      );
      expect(googleFetch).toHaveBeenNthCalledWith(2, 'https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: 'Bearer test-access-token' },
      });

      const sessionCookie: string | undefined = signedIn.headers
        .getSetCookie()
        .find((header: string): boolean => /^test-auth-session=[^;]/u.test(header))
        ?.split(';')[0];
      expect(sessionCookie).toBeDefined();
      const requestAdmin: ReturnType<typeof toWebHandler> = toWebHandler(
        createApp().use(defineEventHandler(requireAdmin)),
      );
      const admin: Response = await requestAdmin(
        new Request('https://example.test/admin', { headers: { cookie: sessionCookie ?? '' } }),
      );
      expect(admin.status).toBe(200);
    });

    it('rejects mismatched state without calling Google or clearing the current cookie', async (): Promise<void> => {
      const provider = stubGoogle(true);
      const { cookie, state } = await startOAuth();
      const response: Response = await requestOAuth(
        new Request('https://example.test/auth/callback?code=test-code&state=wrong-state', { headers: { cookie } }),
      );

      expect(response.headers.get('location')).toBe(AUTH_ERROR_URL);
      expect(response.headers.getSetCookie()).toEqual([]);
      expect(provider).toHaveBeenCalledTimes(1);

      const matchingResponse: Response = await requestOAuth(
        new Request(`https://example.test/auth/callback?code=test-code&state=${state}`, { headers: { cookie } }),
      );

      expect(matchingResponse.headers.get('location')).toBe('/');
      expect(matchingResponse.headers.getSetCookie()).toEqual([expect.stringMatching(/^__Host-jj-google-oauth=;/u)]);
    });

    it('rejects the correct state when it comes from a different browser', async (): Promise<void> => {
      const provider = stubGoogle(true);
      const { state } = await startOAuth();
      const response: Response = await requestOAuth(
        new Request(`https://example.test/auth/callback?code=test-code&state=${state}`),
      );

      expect(response.headers.get('location')).toBe(AUTH_ERROR_URL);
      expect(provider).toHaveBeenCalledTimes(1);
    });

    it.each([undefined, false, true])(
      'only grants admin when Google explicitly verifies an allow-listed email (%s)',
      async (emailVerified: boolean | undefined): Promise<void> => {
        stubGoogle(emailVerified);
        const { cookie, state } = await startOAuth();
        const response: Response = await requestOAuth(
          new Request(`https://example.test/auth/callback?code=test-code&state=${state}`, { headers: { cookie } }),
        );

        expect(response.headers.get('location')).toBe('/');
        expect(replaceUserSession).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            isAdmin: emailVerified === true,
            secure: { googleEmailVerified: emailVerified === true },
          }),
        );
      },
    );
  });

  describe(symbolName(requireAdmin), (): void => {
    it('denies legacy admin access until verified sign-in renews the session for the same email', async (): Promise<void> => {
      const session: UserSessionRequired = {
        id: 'test-session',
        isAdmin: true,
        loggedInAt: 1,
        user: {
          email: ADMIN_EMAIL,
          name: 'Test admin',
          sub: 'test-google-subject',
        },
      };
      vi.stubGlobal('requireUserSession', vi.fn().mockResolvedValue(session));
      vi.stubGlobal(
        'replaceUserSession',
        vi.fn(
          (_event: H3Event, data: Partial<UserSessionRequired>): UserSessionRequired => Object.assign(session, data),
        ),
      );
      const request: ReturnType<typeof toWebHandler> = toWebHandler(createApp().use(defineEventHandler(requireAdmin)));

      expect((await request(new Request('https://example.test/'))).status).toBe(403);

      stubGoogle(true);
      const { cookie, state } = await startOAuth();
      const response: Response = await requestOAuth(
        new Request(`https://example.test/auth/callback?code=test-code&state=${state}`, { headers: { cookie } }),
      );

      expect(response.headers.get('location')).toBe('/');
      expect((await request(new Request('https://example.test/'))).status).toBe(200);
    });

    it('checks the current allow-list even when the session was previously admin', async (): Promise<void> => {
      const session: UserSessionRequired = {
        id: 'test-session',
        isAdmin: true,
        loggedInAt: 1,
        secure: { googleEmailVerified: true },
        user: {
          email: 'former-admin@example.test',
          name: 'Former admin',
          sub: 'test-google-subject',
        },
      };
      vi.stubGlobal('requireUserSession', vi.fn().mockResolvedValue(session));
      const request: ReturnType<typeof toWebHandler> = toWebHandler(createApp().use(defineEventHandler(requireAdmin)));

      expect((await request(new Request('https://example.test/'))).status).toBe(403);
    });
  });
});
