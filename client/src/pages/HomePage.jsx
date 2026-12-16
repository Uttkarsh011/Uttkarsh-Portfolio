import About from '../sections/About';
import Certifications from '../sections/Certifications';
import Contact from '../sections/Contact';
import Education from '../sections/Education';
import Hero from '../sections/Hero';
import LearningJourney from '../sections/LearningJourney';
import Progress from '../sections/Progress';
import Projects from '../sections/Projects';
import Resume from '../sections/Resume';
import Skills from '../sections/Skills';

/**
 * Main portfolio page rendering all public sections cleanly in navigation order.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Education />
      <Certifications />
      <LearningJourney />
      <Progress />
      <Resume />
      <Contact />
    </>
  );
}
