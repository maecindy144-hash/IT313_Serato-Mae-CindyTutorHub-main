import { Category, TutorSession } from '@/types/tutoring';

export type FilterCategory = 'All' | Category;

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: FilterCategory
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory =
      category === 'All' || session.category === category;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      session.subject.toLowerCase().includes(normalizedQuery) ||
      session.tutor.toLowerCase().includes(normalizedQuery)
    );
  });
}