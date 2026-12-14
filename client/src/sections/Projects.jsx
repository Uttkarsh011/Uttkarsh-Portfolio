import { motion } from 'framer-motion';
import ProjectCard from '../components/common/ProjectCard';
import SectionHeading from '../components/common/SectionHeading';
import SectionWrapper from '../components/common/SectionWrapper';
import { getPublishedProjects, projectsData } from '../data/projectsData';

const cardEntrance = {
  hidden: { opacity: 0, y: 16 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      delay: Math.min(index, 5) * 0.07,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

/**
 * Projects Laboratory section (#projects) dynamically mapping published projects
 * from projectsData without any hard-coded project count.
 */
export default function Projects({ headingAs = 'h2', items = projectsData }) {
  const publishedProjects = getPublishedProjects(items);

  return (
    <SectionWrapper
      id="projects"
      ariaLabelledBy="projects-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-8">
        <SectionHeading
          as={headingAs}
          headingId="projects-heading"
          eyebrow="Projects"
          title="Projects Laboratory"
          description="Selected work will appear here."
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {publishedProjects.map((project, index) => (
            <motion.div
              key={project.id || project.slug}
              custom={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={cardEntrance}
              className="min-w-0"
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
