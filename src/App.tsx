import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { CI, Cloud, Features, FileMarquee, Footer, HowItWorks, Limits, Rules, Usage } from './components/Sections'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FileMarquee />
        <Features />
        <HowItWorks />
        <Usage />
        <Rules />
        <CI />
        <Cloud />
        <Limits />
      </main>
      <Footer />
    </>
  )
}
