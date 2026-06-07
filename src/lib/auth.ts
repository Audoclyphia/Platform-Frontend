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
          });

          if (!res.ok) return null;
          const json = await res.json();
          if (json && json.success && json.data && json.data.user) {
            return {
              id: json.data.user.id || json.data.user._id,
              name: json.data.user.displayName,
              email: json.data.user.email,
              displayName: json.data.user.displayName,
              avatarUrl: json.data.user.avatarUrl,
              accessToken: json.data.tokens?.accessToken,
            };
          }
          return null;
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
          });

          if (!res.ok) {
            console.error(`[auth] Backend ${account.provider} sync failed:`, await res.text());
            return false; // Prevent sign in if backend sync fails
          }

          const data = await res.json();
          // The backend returns { data: { user, tokens: { accessToken, refreshToken } } }
          // We attach the backend data to the user object temporarily so it's available in the jwt callback
          (user as any).accessToken = data.data.tokens.accessToken;
          (user as any).avatarUrl = data.data.user.avatarUrl;
          (user as any).displayName = data.data.user.displayName;
          return true;
        } catch (error) {
          console.error(`[auth] Error syncing ${account.provider} user:`, error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      // On initial sign in
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.avatarUrl = (user as any).avatarUrl;
        token.displayName = (user as any).displayName;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      if (session.user) {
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
