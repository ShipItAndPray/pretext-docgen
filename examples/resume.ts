import { createResume } from '../src/templates/resume.js';
import { writeFile } from 'fs/promises';

async function main() {
  const pdf = await createResume({
    name: 'Jane Smith',
    title: 'Senior Software Engineer',
    email: 'contact [at] janesmith.dev',
    phone: '(555) 987-6543',
    location: 'San Francisco, CA',
    github: 'github.com/janesmith',
    linkedin: 'linkedin.com/in/janesmith',
    summary: 'Full-stack engineer with 8 years of experience building scalable web applications and distributed systems. Passionate about developer tools, performance optimization, and clean architecture.',
    experience: [
      {
        company: 'TechCorp',
        title: 'Senior Software Engineer',
        startDate: 'Jan 2022',
        endDate: 'Present',
        bullets: [
          'Led migration of monolithic Rails app to microservices, reducing deploy time by 80%',
          'Built real-time data pipeline processing 10M events/day using Kafka and Flink',
          'Mentored team of 5 junior engineers, improving team velocity by 30%',
          'Designed and implemented API gateway handling 50K req/s with 99.99% uptime',
        ],
      },
      {
        company: 'StartupXYZ',
        title: 'Software Engineer',
        startDate: 'Jun 2018',
        endDate: 'Dec 2021',
        bullets: [
          'Developed core payment processing system handling $2M daily transactions',
          'Reduced API latency by 40% through database optimization and caching',
          'Built customer-facing analytics dashboard used by 10K+ daily active users',
        ],
      },
    ],
    education: [
      { school: 'MIT', degree: 'BS Computer Science', graduationDate: '2018', gpa: '3.8' },
    ],
    skills: [
      'TypeScript', 'React', 'Node.js', 'Python', 'Go',
      'PostgreSQL', 'Redis', 'Kafka', 'AWS', 'Docker', 'Kubernetes',
      'GraphQL', 'gRPC', 'Terraform',
    ],
    certifications: [
      'AWS Solutions Architect Professional',
      'Certified Kubernetes Administrator (CKA)',
    ],
  });

  await writeFile('resume-example.pdf', pdf);
  console.log('Generated resume-example.pdf (%d bytes)', pdf.length);
}

main().catch(console.error);
