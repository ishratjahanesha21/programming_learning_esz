import HeroSection from '@/components/home/HeroSection'
import MarqueeSection from '@/components/home/MarqueeSection'
import LanguagesSection from '@/components/home/LanguagesSection'
import ScenariosSection from '@/components/home/ScenariosSection'
import CoursesSection from '@/components/home/CoursesSection'
import CompilerSection from '@/components/home/CompilerSection'
import TestimonialsSection from '@/components/home/TestimonialsSection'
import FaqSection from '@/components/home/FaqSection'
import CtaSection from '@/components/home/CtaSection'
import Footer from '@/components/layout/Footer'

interface HomePageProps {
  searchParams?: {
    section?: string
  }
}

const sectionMap: Record<string, React.ReactNode> = {
  langs: <LanguagesSection />,
  courses: <CoursesSection />,
  compiler: <CompilerSection />,
  faq: <FaqSection />,
  languages: <LanguagesSection />,
  scenarios: <ScenariosSection />,
  testimonials: <TestimonialsSection />,
  cta: <CtaSection />,
}

export default function HomePage({ searchParams }: HomePageProps) {
  const selectedSection = searchParams?.section
    ? sectionMap[searchParams.section]
    : null

  return (
    <main>
      {selectedSection ? (
        <>{selectedSection}</>
      ) : (
        <>
          <HeroSection />
          <MarqueeSection />
          <LanguagesSection />
          <ScenariosSection />
          <CoursesSection />
          <CompilerSection />
          <TestimonialsSection />
          <FaqSection />
          <CtaSection />
        </>
      )}
      <Footer />
    </main>
  )
}
