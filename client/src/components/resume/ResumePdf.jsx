import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#FFFFFF',
    color: '#111111',
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.4,
    paddingTop: 34,
    paddingBottom: 34,
    paddingHorizontal: 38,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
    paddingBottom: 10,
    marginBottom: 12,
  },
  name: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 19,
    lineHeight: 1.2,
    marginBottom: 3,
    color: '#000000',
  },
  title: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    lineHeight: 1.3,
    marginBottom: 6,
    color: '#222222',
  },
  contactLine: {
    fontSize: 9.2,
    lineHeight: 1.4,
    color: '#222222',
  },
  link: {
    color: '#111111',
    textDecoration: 'underline',
  },
  section: {
    marginBottom: 11,
  },
  sectionHeading: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    borderBottomWidth: 0.75,
    borderBottomColor: '#DDDDDD',
    paddingBottom: 2,
    marginBottom: 5,
    color: '#000000',
  },
  paragraph: {
    fontSize: 9.8,
    marginBottom: 4,
    color: '#111111',
  },
  subLabel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9.5,
    marginTop: 3,
    marginBottom: 2,
    color: '#111111',
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 2,
    paddingLeft: 4,
  },
  bulletMark: {
    width: 10,
    fontSize: 9.5,
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    color: '#111111',
  },
  itemBlock: {
    marginBottom: 6,
  },
  itemTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: '#000000',
  },
  itemMeta: {
    fontSize: 9.5,
    color: '#333333',
  },
  skillRow: {
    fontSize: 9.6,
    marginBottom: 3,
    color: '#111111',
  },
  skillCategory: {
    fontFamily: 'Helvetica-Bold',
  },
});

/**
 * ATS-friendly single-column A4 resume PDF document.
 * Uses built-in Helvetica font, black text on white background, no images or tables,
 * and omits empty sections automatically.
 */
export default function ResumePdf({ data, skillGroups, projects }) {
  const { header, summary, careerGoals, education, experience, certifications, achievements } = data;

  return (
    <Document
      title={`${header.name} - Resume`}
      author={header.name}
      subject={header.title}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{header.name}</Text>
          <Text style={styles.title}>{header.title}</Text>
          <Text style={styles.contactLine}>
            Email:{' '}
            <Link src={`mailto:${header.email}`} style={styles.link}>
              {header.email}
            </Link>
          </Text>
          <Text style={styles.contactLine}>
            LinkedIn:{' '}
            <Link src={header.linkedin} style={styles.link}>
              {header.linkedin}
            </Link>
          </Text>
          <Text style={styles.contactLine}>
            GitHub:{' '}
            <Link src={header.github} style={styles.link}>
              {header.github}
            </Link>
          </Text>
        </View>

        {/* Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Summary</Text>
          <Text style={styles.paragraph}>{summary}</Text>
          {Array.isArray(careerGoals) && careerGoals.length > 0 ? (
            <View>
              <Text style={styles.subLabel}>Career Focus:</Text>
              {careerGoals.map((goal) => (
                <View key={goal} style={styles.bulletRow}>
                  <Text style={styles.bulletMark}>-</Text>
                  <Text style={styles.bulletText}>{goal}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* Education */}
        {Array.isArray(education) && education.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Education</Text>
            {education.map((edu) => (
              <View key={`${edu.degree}-${edu.college}`} style={styles.itemBlock}>
                <Text style={styles.itemTitle}>{edu.degree}</Text>
                <Text style={styles.itemMeta}>
                  {edu.college} | {edu.academicYear}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Skills (Names Only) */}
        {Array.isArray(skillGroups) && skillGroups.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Skills</Text>
            {skillGroups.map((group) => (
              <Text key={group.category} style={styles.skillRow}>
                <Text style={styles.skillCategory}>{group.category}: </Text>
                {group.skills.join(', ')}
              </Text>
            ))}
          </View>
        ) : null}

        {/* Projects (omitted when none have real content) */}
        {Array.isArray(projects) && projects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Projects</Text>
            {projects.map((project) => (
              <View key={project.id || project.slug} style={styles.itemBlock}>
                <Text style={styles.itemTitle}>{project.title}</Text>
                {project.shortDescription ? (
                  <Text style={styles.paragraph}>{project.shortDescription}</Text>
                ) : null}
                {Array.isArray(project.technologies) && project.technologies.length > 0 ? (
                  <Text style={styles.itemMeta}>
                    Technologies: {project.technologies.join(', ')}
                  </Text>
                ) : null}
                {project.githubUrl ? (
                  <Text style={styles.itemMeta}>GitHub: {project.githubUrl}</Text>
                ) : null}
                {project.liveUrl ? (
                  <Text style={styles.itemMeta}>Live: {project.liveUrl}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Experience (omitted when empty) */}
        {Array.isArray(experience) && experience.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Experience</Text>
            {experience.map((exp, idx) => (
              <View key={`${exp.role}-${idx}`} style={styles.itemBlock}>
                <Text style={styles.itemTitle}>
                  {exp.role} — {exp.organization}
                </Text>
                {exp.duration ? <Text style={styles.itemMeta}>{exp.duration}</Text> : null}
                {Array.isArray(exp.highlights)
                  ? exp.highlights.map((line) => (
                      <View key={line} style={styles.bulletRow}>
                        <Text style={styles.bulletMark}>-</Text>
                        <Text style={styles.bulletText}>{line}</Text>
                      </View>
                    ))
                  : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Certifications (omitted when empty) */}
        {Array.isArray(certifications) && certifications.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Certifications</Text>
            {certifications.map((cert, idx) => (
              <View key={`${cert.title}-${idx}`} style={styles.bulletRow}>
                <Text style={styles.bulletMark}>-</Text>
                <Text style={styles.bulletText}>
                  {cert.title}
                  {cert.issuer ? ` — ${cert.issuer}` : ''}
                  {cert.date ? ` (${cert.date})` : ''}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Achievements (omitted when empty) */}
        {Array.isArray(achievements) && achievements.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Achievements</Text>
            {achievements.map((item, idx) => (
              <View key={`${item.title}-${idx}`} style={styles.bulletRow}>
                <Text style={styles.bulletMark}>-</Text>
                <Text style={styles.bulletText}>
                  {item.title}
                  {item.context ? ` — ${item.context}` : ''}
                  {item.date ? ` (${item.date})` : ''}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
