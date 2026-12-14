import { motion } from 'framer-motion';
import { BarChart3, BrainCircuit, Code2, Database, Layout } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SectionHeading from '../components/common/SectionHeading';
import SectionWrapper from '../components/common/SectionWrapper';
import { SKILL_CATEGORIES, SKILLS_DATA } from '../data/skillsData';
import { cn } from '../utils/cn';

const CATEGORY_ICONS = {
  Programming: Code2,
  Frontend: Layout,
  'Data Science': BarChart3,
  'AI/ML': BrainCircuit,
  'Database and Tools': Database,
};

const cardEntrance = {
  hidden: { opacity: 0, y: 16 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      delay: index * 0.07,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

/**
 * Technical Skills section (#skills) grouping skills by category (names only).
 */
export default function Skills({ headingAs = 'h2' }) {
  const groupedCategories = SKILL_CATEGORIES.map((category) => ({
    category,
    icon: CATEGORY_ICONS[category] || Code2,
    items: SKILLS_DATA.filter((skill) => skill.category === category),
  }));

  return (
    <SectionWrapper
      id="skills"
      ariaLabelledBy="skills-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-8">
        <SectionHeading
          as={headingAs}
          headingId="skills-heading"
          eyebrow="Skills"
          title="Technical Skills"
        />

        {/* Categorised Skill Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {groupedCategories.map((group, index) => {
            const Icon = group.icon;
            const isFullWidthRow = index === groupedCategories.length - 1;

            return (
              <motion.div
                key={group.category}
                custom={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.12 }}
                variants={cardEntrance}
                className={cn('flex min-w-0', isFullWidthRow && 'md:col-span-2')}
              >
                <GlassCard className="flex w-full flex-col gap-5">
                  <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                    <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                      {group.category}
                    </h3>
                  </div>

                  <ul className="flex flex-wrap gap-2.5">
                    {group.items.map((skill) => (
                      <li
                        key={`${skill.category}-${skill.name}`}
                        className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]/80 px-3.5 py-2 text-sm font-medium text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] hover:border-[var(--color-border-accent)]"
                      >
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
}
