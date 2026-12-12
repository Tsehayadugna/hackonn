/**
 * Shared Hackathon & Challenge Type Metadata
 * Maps backend `hackathonType` values to consistent UI labels, badges, and descriptions.
 */

export const HACKATHON_TYPES = [
  {
    id: 'bring_your_own',
    code: 'A',
    label: 'Bring Your Own Solution',
    shortLabel: 'Bring Your Own Solution',
    description:
      'Participants come up with their own ideas and bring their own solution within the hackathon theme.',
    badgeClass: 'bg-brand-50 text-brand-500 border-brand-200'
  },
  {
    id: 'organizer_problem',
    code: 'B',
    label: 'Organizer Gives You a Problem',
    shortLabel: 'Organizer Problem',
    description:
      'The hackathon organizer gives participants a specific problem statement and requirements to solve.',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    id: 'solo',
    code: 'C',
    label: 'Problems to Solve Solo',
    shortLabel: 'Solo Problems',
    description:
      'Individual problem-solving challenges built independently by solo developers — no team needed.',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200'
  }
];

export function getHackathonTypeMeta(typeId) {
  return (
    HACKATHON_TYPES.find((t) => t.id === typeId) || HACKATHON_TYPES[0]
  );
}
