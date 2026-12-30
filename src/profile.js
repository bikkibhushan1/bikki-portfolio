export const profile = {
  name: 'Bikki Bhushan',
  role: 'Software Engineer | Frontend Platforms & Developer Infrastructure',
  location: 'Bengaluru, India',
  bio: 'I build frontend platforms and developer tools at Oracle. On the Redwood Platform team, I make UI components work better with keyboards and screen readers, and help engineers test and release changes across dozens of modules.',
  portrait: '',
  resume: '/Bikki_Bhushan_Software_Engineer_Resume.pdf',
  email: 'bikkibhushan1@gmail.com',
  phone: '+91 75191 59487',
  links: [
    { label: 'GitHub', url: 'https://github.com/bikkibhushan1' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/bikkibhushan1/' },
  ],
  siteUrl: 'https://bikki-portfolio-seven.vercel.app/',
  experience: [
    {
      organization: 'Oracle',
      role: 'Platform Software Engineer 2 · Redwood Platform',
      location: 'Bengaluru, India',
      start: '2024-06',
      end: 'present',
      highlights: [
        'Split Maven tests for 62 Visual Builder Studio modules across 10 parallel CI jobs, eliminating duplicate test runs and combining the reports.',
        'Delivered 17 Oracle JET fixes across UI components, tests and documentation. Improved keyboard navigation, focus and reflow at up to 400% zoom, and resolved screen reader issues in JAWS and VoiceOver.',
        'Automated database setup for integration tests, extended Jenkins pipelines and resolved Kubernetes DNS issues with CoreDNS and Helm.',
        'Handled 31 backport requests for eight fixes across ten Oracle ADF and Fusion Applications patch targets.',
      ],
    },
    {
      organization: 'Skillmine Technology',
      role: 'Software Developer',
      location: 'Bengaluru, India',
      start: '2021-05',
      end: '2024-05',
      highlights: [
        'Cut administrative document-sharing time by 60% at KlubWorks and streamlined investor payouts.',
        'Built customer selection and onboarding flows for ZestMoney that reduced completion time by 40%.',
        'Led development of NAFED storefronts and administration portals, and built a point-of-sale system deployed across all NAFED retail stores.',
        'Developed shopping and account features for Ecompass Care and Sterling Accuris with Next.js.',
      ],
    },
    {
      organization: 'Xpcover',
      role: 'Software Engineer Intern',
      location: 'Bengaluru, India',
      start: '2020-05',
      end: '2020-08',
      highlights: [
        'Built React applications for insurance products, integrating REST APIs, JWT authentication and BcryptJS password hashing.',
      ],
    },
    {
      organization: 'Redtron Services',
      role: 'Software Engineer Intern',
      location: 'Bengaluru, India',
      start: '2019-06',
      end: '2019-07',
      highlights: [
        'Built an Android app in Java to monitor and control water management hardware remotely using Firebase, Raspberry Pi and microcontrollers.',
      ],
    },
  ],
  projects: [
    {
      title: 'Robotic hand & humanoid',
      summary:
        'I designed and built a robotic hand with seven degrees of freedom. It mirrors human hand movements tracked by Leap Motion. I also helped build a biped humanoid robot with 19 degrees of freedom.',
      stack: ['Leap Motion', 'Motion tracking', 'Robotics'],
    },
    {
      title: 'Ecompass Care',
      summary:
        'I built an online store with memberships, rewards and a product catalog. A reusable UI kit let multiple brands configure the same storefront through an API.',
      stack: ['Next.js', 'UI SDK', 'API integration'],
    },
    {
      title: 'Sterling Accuris',
      summary:
        'I built address management, shopping cart and profile features for a healthcare platform. I connected CrafterCMS to the application so editors could update page content.',
      stack: ['Next.js', 'JavaScript', 'CrafterCMS', 'FreeMarker'],
    },
    {
      title: 'Robotics Society · NIT Hamirpur',
      summary:
        'As an executive member, I organized technical events and mentored more than 250 students in hands-on workshops on programming, hardware integration and autonomous robots.',
      stack: ['Programming', 'Hardware integration', 'Autonomous systems'],
    },
  ],
  skills: [
    {
      group: 'Languages',
      items: ['JavaScript (ES6+)', 'TypeScript', 'Java', 'Python', 'Bash', 'C++'],
    },
    {
      group: 'Frontend',
      items: [
        'React.js',
        'Next.js',
        'AngularJS',
        'Oracle JET',
        'HTML5',
        'CSS3',
        'SCSS',
        'Material UI',
      ],
    },
    { group: 'Accessibility', items: ['WCAG', 'WAI-ARIA', 'JAWS', 'VoiceOver'] },
    {
      group: 'Backend',
      items: [
        'Spring Framework',
        'Oracle ADF',
        'JSF',
        'REST APIs',
        'GraphQL',
        'JWT',
        'Apache Tomcat',
      ],
    },
    {
      group: 'Cloud & DevOps',
      items: [
        'Oracle Cloud Infrastructure (OCI)',
        'Kubernetes',
        'Helm',
        'Jenkins',
        'Maven',
        'Git',
        'Linux',
        'CI/CD',
        'YAML',
      ],
    },
    {
      group: 'Testing & tools',
      items: [
        'Selenium WebDriver',
        'JUnit',
        'Maven Surefire',
        'Jira',
        'Postman',
        'Chrome DevTools',
        'Firebase',
        'Figma',
      ],
    },
  ],
  education: [
    {
      school: 'Indian Institute of Information Technology, Una',
      initials: 'IIIT',
      degree: 'B.Tech. in Computer Science and Engineering',
      location: 'Himachal Pradesh, India',
      start: '2017-06',
      end: '2021-05',
    },
  ],
}

export function initials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export const links = profile.links.filter((link) => link.label && link.url)
export const telephone = profile.phone?.replace(/[^\d+]/g, '')

export const number = (n) => String(n).padStart(2, '0')

const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
function formatDate(value) {
  if (value === 'present') return 'Present'
  if (!value?.includes('-')) return value
  return month.format(new Date(value + '-01T00:00:00Z'))
}

export const range = (record) =>
  [record.start, record.end].filter(Boolean).map(formatDate).join(' – ')

// Reading order is independent of the panels. Positions are local to the left wall or corkboard.
export const sections = [
  {
    id: 'about',
    label: 'About me',
    data: profile.name,
    paper: [-5.42, 4.04, 1.53, 1.94, -0.057],
  },
  {
    id: 'experience',
    label: 'Work experience',
    data: profile.experience.filter((job) => job.organization),
    paper: [-3.54, 4.03, 1.83, 2.02, 0.037, 0xf43818],
  },
  {
    id: 'projects',
    label: 'Projects',
    data: profile.projects.filter((project) => project.title),
    paper: [-1.21, 0.21, 1.18, 1.25, 0.062, 0xeb3514],
  },
  {
    id: 'skills',
    label: 'Skills',
    data: profile.skills.filter((skill) => skill.group && skill.items?.some(Boolean)),
    paper: [-1.74, 4.5, 1.2, 1.16, -0.094, 0xffbf24],
  },
  {
    id: 'education',
    label: 'Education',
    data: profile.education.filter((record) => record.school),
    paper: [0.1, 0.01, 1.23, 1.48, -0.06],
  },
  {
    id: 'contact',
    label: 'Contact',
    data: [profile.email, telephone, ...links].filter(Boolean),
    paper: [1.34, 0.16, 1.06, 1.06, 0.064, 0x3081df],
  },
]
  .filter((section) => section.data?.length)
  .map((section, index) => ({ ...section, index, number: number(index + 1) }))

export const byId = new Map(sections.map((section) => [section.id, section]))
