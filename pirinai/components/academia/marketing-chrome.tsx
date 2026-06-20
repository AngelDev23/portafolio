import { Footer } from '@/components/academia/footer'
import { Header } from '@/components/academia/header'
import { NeuralBackground } from '@/components/academia/neural-background'

export function MarketingChrome({
  children,
  decoration,
}: Readonly<{
  children: React.ReactNode
  /** Slot opcional para añadir capas de fondo (ej. FloatingNebulae) entre el
   *  canvas neural y el contenido. */
  decoration?: React.ReactNode
}>) {
  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <NeuralBackground />
      {decoration}
      <div className="relative z-10">
        <Header />
        <div className="pt-24">{children}</div>
        <Footer />
      </div>
    </div>
  )
}
