import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import ThemeProvider from "./components/ThemeProvider";
import NavigationWrapper from "./components/NavigationWrapper"; // New component
import Footer from "./components/Footer";
import { AuthProvider } from "./context/AuthContext";

{
  /*export const metadata = {
  title: "RSS LMS",
  description: "RSS Server feeding into LMS",
};*/
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="d-flex flex-column min-vh-100">
        <AuthProvider>
          <ThemeProvider>
            {/* This wrapper will conditionally show/hide the header, navbar, and footer */}
            <NavigationWrapper>{children}</NavigationWrapper>
          </ThemeProvider>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
