import "./globals.css"
import { ToastContainer } from "react-toastify"
import { AuthProvider } from "@/lib/context/AuthContext"

export const metadata = {
  title: "QuizerAI — AI-Powered School Management",
  description:
    "Automate attendance, track student progress, manage fees, and generate report cards effortlessly with intelligent AI tools.",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <ToastContainer
            position="top-right"
            autoClose={3500}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
            toastStyle={{
              fontFamily: "Avenir, Avenir Next, Segoe UI, system-ui, sans-serif",
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(37,32,100,0.12)",
            }}
          />
        </AuthProvider>
      </body>
    </html>
  )
}
