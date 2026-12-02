import { personalInfo as p, stats } from '../src/data/profile.js';
import { experience } from '../src/data/experience.js';
import { projects } from '../src/data/projects.js';
import { skills } from '../src/data/skills.js';
import { education } from '../src/data/education.js';
import { certifications } from '../src/data/certifications.js';
import projectContext from '../src/data/project.json' with { type: 'json' };

const repositoryProjectFacts = projectContext.projects
  .filter((project) => project.chatbot_visible)
  .flatMap((project) => [
    `${project.name}: ${project.summary} Stack: ${project.technologies.join(', ')}.`,
    `${project.name} capabilities: ${project.capabilities.join('; ')}.`,
    `${project.name} evidence and limits: ${project.evidence_level}. ${project.limitations.join(' ')}`,
  ]);

const recruiterKnowledge = projectContext.recruiter_knowledge;
const recruiterFacts = [
  ...recruiterKnowledge.recruiter_faq.map((item) => item.answer),
  ...recruiterKnowledge.interview_story_bank.map((story) =>
    `${story.topic}: ${story.situation} ${story.task || ''} ${story.action.join(' ')} ${story.result}`.trim(),
  ),
  `Learning milestones: ${recruiterKnowledge.certifications_and_learning.join('; ')}.`,
  ...projectContext.portfolio_only_project_entries.map((project) => `${project.name}: ${project.summary}`),
];

// Only these public passages may be returned to a visitor; never relay raw model text.
export const facts = [
  `${p.name} is a ${p.title} with ${p.experience.toLowerCase()} of experience. ${p.headline}`,
  `Contact Ashhar: ${p.email}. LinkedIn: ${p.linkedin}. GitHub: ${p.github}. LeetCode: ${p.leetcode}.`,
  `Portfolio highlights: ${stats.map(s => `${s.value} ${s.label}`).join('; ')}.`,
  ...experience.flatMap(j => [
    `${j.company}: ${j.role}, ${j.location} (${j.start} – ${j.end}). ${j.description}`,
    ...j.achievements.map(a => `${j.company}: ${a}`),
  ]),
  `Ashhar’s projects include ${projects.map(x => x.title).join(', ')}.`,
  ...projects.flatMap(x => [
    `${x.title}: ${x.description} Stack: ${x.technologies.join(', ')}.${x.github ? ` Repository: ${x.github}` : ''}`,
    ...x.highlights.map(h => `${x.title}: ${h}.`),
    ...(x.architecture ? [`${x.title} architecture: ${x.architecture.map(s => `${s.label} (${s.tech})`).join(' → ')}.`] : []),
  ]),
  ...repositoryProjectFacts,
  ...recruiterFacts,
  ...Object.values(skills).map(s => `${s.label}: ${s.items.join(', ')}.`),
  ...education.map(e => `${e.degree || e.program} at ${e.institution} (${e.start} – ${e.end}). ${e.branch ? `${e.branch}, CGPA ${e.cgpa}.` : e.subjects.join(', ') + '.'}`),
  `Certifications: ${certifications.map(c => `${c.title} (${c.issuer})`).join('; ')}.`,
  ...certifications.filter(c => c.description).map(c => `${[c.title, c.issuer, c.date].filter(Boolean).join(' · ')}: ${c.description}`),
];
