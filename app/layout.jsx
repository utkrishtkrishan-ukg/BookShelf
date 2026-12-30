import "./globals.css";
import { SavedReposProvider } from "./components/saved-repos-provider";
import RepoChatbot from "./components/repo-chatbot";

export const metadata = {
  title: "Good Repo — GitHub discovery for developers",
  description:
    "Discover, search, understand, and save open-source GitHub repositories and agent skills.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link
          rel="preload"
          href="/fonts/figtree-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <SavedReposProvider>
          {children}
          <RepoChatbot />
        </SavedReposProvider>
      </body>
    </html>
  );
}
