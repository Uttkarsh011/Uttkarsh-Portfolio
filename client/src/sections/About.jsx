import { motion } from 'framer-motion';
import { Cpu, GraduationCap, Target } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SectionHeading from '../components/common/SectionHeading';
import SectionWrapper from '../components/common/SectionWrapper';
import { profileData } from '../data/profileData';

const cardEntrance = {
  hidden: { opacity: 0, y: 16 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      delay: index * 0.08,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

/**
 * About section (#about) presenting academic background, technical interests,
 * and career focus using staggered GlassCards.
 */
export default function About({ headingAs = 'h2' }) {
  return (
    <SectionWrapper
      id="about"
      ariaLabelledBy="about-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-10">
        <SectionHeading
          as={headingAs}
          headingId="about-heading"
          eyebrow="About"
          title="Background & Focus"
          description={profileData.aboutSummary}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Education Card */}
          <motion.div
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={cardEntrance}
            className="flex min-w-0"
          >
            <GlassCard className="flex w-full flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                  <GraduationCap className="size-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                    Education
                  </h3>
                </div>

                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-[var(--color-text-secondary)] uppercase">
                      Degree
                    </dt>
                    <dd className="mt-0.5 font-medium text-[var(--color-text-primary)]">
                      {profileData.education.degree}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-[var(--color-text-secondary)] uppercase">
                      Institution
                    </dt>
                    <dd className="mt-0.5 font-medium text-[var(--color-text-primary)]">
                      {profileData.education.college}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-[var(--color-text-secondary)] uppercase">
                      Academic Year
                    </dt>
                    <dd className="mt-0.5 font-medium text-[var(--color-accent)]">
                      {profileData.education.academicYear}
                    </dd>
                  </div>
                </dl>
              </div>
            </GlassCard>
          </motion.div>

          {/* Technical Interests Card */}
          <motion.div
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={cardEntrance}
            className="flex min-w-0"
          >
            <GlassCard className="flex w-full flex-col gap-4">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <Cpu className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                  Technical Interests
                </h3>
              </div>

              <ul className="flex flex-wrap gap-2">
                {profileData.technicalInterests.map((interest) => (
                  <li
                    key={interest}
                    className="rounded-[var(--radius-pill)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] hover:border-[var(--color-border-accent)]"
                  >
                    {interest}
                  </li>
                ))}
              </ul>
            </GlassCard>
          </motion.div>

          {/* Career Goals Card */}
          <motion.div
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={cardEntrance}
            className="flex min-w-0 md:col-span-2 lg:col-span-1"
          >
            <GlassCard className="flex w-full flex-col gap-4">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <Target className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                  Career Goals
                </h3>
              </div>

              <ul className="space-y-2.5 text-sm text-[var(--color-text-secondary)]">
                {profileData.careerGoals.map((goal) => (
                  <li key={goal} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </SectionWrapper>
  );
}
