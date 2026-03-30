import { createDocument } from '../core/Document.js';

export interface ResumeData {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  github?: string;
  summary: string;
  experience: Array<{
    company: string;
    title: string;
    startDate: string;
    endDate: string;
    bullets: string[];
  }>;
  education: Array<{
    school: string;
    degree: string;
    graduationDate: string;
    gpa?: string;
  }>;
  skills: string[];
  certifications?: string[];
}

export async function createResume(data: ResumeData): Promise<Uint8Array> {
  const doc = createDocument({
    pageSize: 'letter',
    margins: { top: 40, right: 50, bottom: 40, left: 50 },
    metadata: {
      title: `${data.name} - Resume`,
      author: data.name,
      creator: '@shipitandpray/pretext-docgen',
    },
  });

  // Name
  doc.addHeading(data.name, 1, {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 2,
  });

  // Title
  doc.addText(data.title, {
    fontSize: 13,
    textAlign: 'center',
    color: '#444444',
    marginBottom: 6,
  });

  // Contact info line
  const contactParts: string[] = [data.email, data.phone, data.location];
  if (data.website) contactParts.push(data.website);
  if (data.linkedin) contactParts.push(data.linkedin);
  if (data.github) contactParts.push(data.github);
  doc.addText(contactParts.join('  |  '), {
    fontSize: 9,
    textAlign: 'center',
    color: '#666666',
    marginBottom: 10,
  });

  doc.addDivider({ color: '#333333', width: 1, margin: 4 });

  // Summary
  doc.addHeading('SUMMARY', 3, {
    fontSize: 12,
    color: '#1a237e',
    marginTop: 8,
    marginBottom: 4,
  });
  doc.addParagraph(data.summary, { fontSize: 10, lineHeight: 1.4 });

  // Experience
  doc.addHeading('EXPERIENCE', 3, {
    fontSize: 12,
    color: '#1a237e',
    marginTop: 12,
    marginBottom: 4,
  });

  for (const exp of data.experience) {
    doc.addText(`${exp.title}`, { fontSize: 11, fontWeight: 'bold', marginBottom: 1 });
    doc.addText(`${exp.company}  |  ${exp.startDate} - ${exp.endDate}`, {
      fontSize: 10,
      color: '#555555',
      marginBottom: 4,
    });

    doc.addList(
      exp.bullets.map((b) => ({ text: b })),
      { type: 'bullet', indent: 15, style: { fontSize: 10, lineHeight: 1.3 } },
    );
    doc.addSpacer(6);
  }

  // Education
  doc.addHeading('EDUCATION', 3, {
    fontSize: 12,
    color: '#1a237e',
    marginTop: 8,
    marginBottom: 4,
  });

  for (const edu of data.education) {
    doc.addText(`${edu.degree}`, { fontSize: 11, fontWeight: 'bold', marginBottom: 1 });
    const eduLine = edu.gpa
      ? `${edu.school}  |  ${edu.graduationDate}  |  GPA: ${edu.gpa}`
      : `${edu.school}  |  ${edu.graduationDate}`;
    doc.addText(eduLine, { fontSize: 10, color: '#555555', marginBottom: 6 });
  }

  // Skills
  doc.addHeading('SKILLS', 3, {
    fontSize: 12,
    color: '#1a237e',
    marginTop: 8,
    marginBottom: 4,
  });
  doc.addText(data.skills.join('  |  '), { fontSize: 10, lineHeight: 1.4 });

  // Certifications
  if (data.certifications && data.certifications.length > 0) {
    doc.addHeading('CERTIFICATIONS', 3, {
      fontSize: 12,
      color: '#1a237e',
      marginTop: 8,
      marginBottom: 4,
    });
    doc.addList(
      data.certifications.map((c) => ({ text: c })),
      { type: 'bullet', style: { fontSize: 10 } },
    );
  }

  return doc.build();
}
