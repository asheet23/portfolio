import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './index.module.css';

const samples = [
  {
    number: '01',
    type: 'Professional documentation',
    title: 'BuildNinja',
    description:
      'Documentation for a self-hosted CI/CD platform, from information architecture and authoring to search and publishing.',
    href: 'https://www.buildninja.io/docs/overview',
    linkLabel: 'Explore BuildNinja docs',
    brand: 'buildninja',
  },
  {
    number: '02',
    type: 'Professional documentation',
    title: 'kenzoAI',
    description:
      'Product documentation for model tiers, credit-based usage, and integration with BuildNinja AI.',
    href: 'https://kenzoai.buildninja.io/docs/overview/',
    linkLabel: 'Explore kenzoAI docs',
    brand: 'kenzoai',
  },
  {
    number: '03',
    type: 'Original portfolio sample',
    title: 'Consolidating onboarding',
    description:
      'A fictional before-and-after case study showing how overlapping setup content can become one task-based guide.',
    href: '/docs/case-studies/consolidate-getting-started',
    linkLabel: 'Read the case study',
  },
];

const capabilities = [
  'Developer documentation',
  'API references',
  'Docs-as-code',
  'CI/CD workflows',
];

export default function Home(): JSX.Element {
  const linkedInMark = useBaseUrl('img/brands/linkedin.svg');
  const brandMarks = {
    buildninja: useBaseUrl('img/brands/buildninja-mark.svg'),
    kenzoai: useBaseUrl('img/brands/kenzoai-favicon.svg'),
  };

  return (
    <Layout
      title="Technical Writing Portfolio"
      description="Asheet Jena is a technical writer with 7+ years of experience in developer documentation, API references, and docs-as-code."
    >
      <main className={styles.home}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Technical writing portfolio</p>
            <Heading as="h1">Clear documentation for complex software.</Heading>
            <p className={styles.intro}>
              I’m Asheet Jena, a technical writer with 7+ years of experience
              helping people understand developer tools, APIs, and software
              workflows.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primaryButton} to="/docs/work-samples">
                Explore my work
              </Link>
              <a
                className={styles.secondaryButton}
                href="https://in.linkedin.com/in/asheetjenaofficial"
                target="_blank"
                rel="noreferrer"
              >
                <img className={styles.linkedInMark} src={linkedInMark} alt="" aria-hidden="true" />
                Connect on LinkedIn
              </a>
            </div>
            <ul className={styles.capabilities} aria-label="Areas of practice">
              {capabilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className={styles.heroNote} aria-label="Portfolio focus">
            <span className={styles.noteLabel}>My focus</span>
            <p>Useful content, considered structure, and reliable publishing.</p>
            <div className={styles.noteRule} />
            <span className={styles.noteMeta}>Writing · systems · outcomes</span>
          </div>
        </section>

        <section className={styles.work} aria-labelledby="selected-work">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Selected work</p>
              <Heading as="h2" id="selected-work">
                Documentation in practice
              </Heading>
            </div>
            <Link className={styles.textLink} to="/docs/work-samples">
              View professional samples <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={styles.cards}>
            {samples.map((sample) => {
              const external = sample.href.startsWith('https://');
              return (
                <article className={styles.card} key={sample.number}>
                  <div className={styles.cardTop}>
                    <span className={styles.cardNumber}>{sample.number}</span>
                    <span className={styles.cardType}>{sample.type}</span>
                  </div>
                  <Heading as="h3">{sample.title}</Heading>
                  <p>{sample.description}</p>
                  {external ? (
                    <a className={styles.cardLink} href={sample.href} target="_blank" rel="noreferrer">
                      {sample.brand && (
                        <img
                          className={`${styles.brandMark} ${sample.brand === 'kenzoai' ? styles.kenzoAiMark : styles.buildNinjaMark}`}
                          src={brandMarks[sample.brand]}
                          alt=""
                          aria-hidden="true"
                        />
                      )}
                      {sample.linkLabel}
                    </a>
                  ) : (
                    <Link to={sample.href}>
                      {sample.linkLabel} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className={styles.about} aria-labelledby="about-heading">
          <div>
            <p className={styles.eyebrow}>How I work</p>
            <Heading as="h2" id="about-heading">
              Good documentation is part of the product.
            </Heading>
          </div>
          <div className={styles.aboutCopy}>
            <p>
              I work across content design and documentation systems: learning
              the product, shaping information around user goals, and building
              workflows that keep docs accurate and maintainable.
            </p>
            <Link className={styles.textLink} to="/docs/intro">
              Explore the portfolio samples <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
        <p className={styles.disclosure}>
          Professional samples link to published product documentation. Original
          examples on this site are clearly identified and use fictional products.
        </p>
      </main>
    </Layout>
  );
}
