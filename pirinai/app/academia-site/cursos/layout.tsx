import { NeuralBackground } from "@/components/academia/neural-background"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <NeuralBackground />
      <Header />
      <main className="relative z-10 min-h-screen pt-24 pb-16">
        {children}
      </main>
      <Footer />
    </>
  )
}
