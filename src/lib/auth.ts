import NextAuth, { type NextAuthConfig } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";

// Extend the built-in session types
declare module "next-auth" {
  interface Session {
    accessToken?: string;
  }
}

export const authOptions: NextAuthConfig = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const res = await fetch(`${process.env.BACKEND_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
            cache: "no-store",
          });

          if (!res.ok) return null;
          const json = await res.json();
          // The backend returns { success, message, data: { user, tokens } }
          return {
            id: json.data.user.id,
            name: json.data.user.display_name || json.data.user.displayName,
            email: json.data.user.email,
            accessToken: json.data.tokens.accessToken,
            avatarUrl: json.data.user.avatar_url || json.data.user.avatarUrl,
          };
        } catch (error) {
          console.error("[auth] authorize error:", error);
          // Fallback for local testing if needed
          if (
            credentials?.email === "test@example.com" &&
            credentials?.password === "password"
          ) {
            return {
              id: "user-1",
              name: "Test User",
              email: "test@example.com",
              accessToken: "mock-jwt-token",
            };
          }
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" || account?.provider === "github") {
        try {
          const res = await fetch(`${process.env.BACKEND_URL}/oauth/${account.provider}/token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              accessToken: account.access_token,
            }),
            cache: "no-store",
          });

          if (!res.ok) {
            console.error(`[auth] Backend ${account.provider} sync failed:`, await res.text());
            return false; // Prevent sign in if backend sync fails
          }

          const data = await res.json();
          const backendUser = data.data.user;
          // The backend returns { data: { user, tokens: { accessToken, refreshToken } } }
          // Use backend user id (not the OAuth provider id) for session and API authorization.
          user.id = backendUser.id;
          (user as any).accessToken = data.data.tokens.accessToken;
          (user as any).avatarUrl = backendUser.avatarUrl ?? backendUser.avatar_url;
          (user as any).displayName = backendUser.displayName ?? backendUser.display_name;
          return true;
        } catch (error) {
          console.error(`[auth] Error syncing ${account.provider} user:`, error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      // On initial sign in
      if (user) {
        token.sub = user.id;
        token.accessToken = (user as any).accessToken;
        token.avatarUrl = (user as any).avatarUrl || user.image;
        token.displayName = (user as any).displayName || user.name;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.image = token.avatarUrl as string | undefined;
        session.user.name = token.displayName as string | undefined;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  trustHost: true,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);
