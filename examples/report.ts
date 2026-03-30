import { createReport } from '../src/templates/report.js';
import { writeFile } from 'fs/promises';

async function main() {
  const pdf = await createReport({
    title: 'Q4 2026 Financial Report',
    subtitle: 'Acme Corporation',
    author: 'Finance Team',
    date: 'March 29, 2026',
    includeTableOfContents: true,
    headerText: 'Acme Corp - Confidential',
    sections: [
      {
        title: 'Executive Summary',
        content: 'Acme Corporation delivered strong results in Q4 2026, with revenue growing 21% quarter over quarter. This growth was primarily driven by three new enterprise accounts and expansion of existing customer contracts. Operating expenses remained well controlled, increasing only 6% despite the addition of 15 new team members.',
      },
      {
        title: 'Revenue Analysis',
        content: 'Total revenue for Q4 reached $5.1M, up from $4.2M in Q3. The enterprise segment continues to be our primary growth driver.',
        subsections: [
          {
            title: 'Enterprise Segment',
            content: 'Enterprise revenue grew 35% QoQ to $3.2M. Three new enterprise accounts were signed: MegaCorp ($500K ARR), TechGiant ($350K ARR), and GlobalInc ($280K ARR). Net revenue retention for enterprise was 125%.',
          },
          {
            title: 'SMB Segment',
            content: 'SMB revenue remained flat at $1.9M. Churn in the SMB segment was 3.5%, slightly above our 3% target. We are implementing new onboarding flows expected to reduce churn by 20% in Q1 2027.',
          },
        ],
      },
      {
        title: 'Outlook',
        content: 'We project Q1 2027 revenue of $5.8-6.2M based on current pipeline and signed contracts. Two additional enterprise deals are in late-stage negotiations and expected to close by end of January.',
      },
    ],
  });

  await writeFile('report-example.pdf', pdf);
  console.log('Generated report-example.pdf (%d bytes)', pdf.length);
}

main().catch(console.error);
