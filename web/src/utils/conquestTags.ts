import type { ActivityReportDTO } from '../api/models/schemas'

// OpTypeEnum.Conquest in the backend.
const conquestOpTypeId = 5

interface ConquestTag {
  label: 'Solo' | 'Duo'
  description: string
  reportId: string
}

export function getConquestTags(
  opTypeId: number | undefined,
  reports: readonly ActivityReportDTO[],
): ConquestTag[] {
  if (opTypeId !== conquestOpTypeId) return []

  return [
    { count: 1, label: 'Solo' as const, description: 'Completed with one player' },
    { count: 2, label: 'Duo' as const, description: 'Completed with exactly two players' },
  ].flatMap(({ count, label, description }) => {
    const report = reports
      .filter((r) => r.completed && r.playerCount === count)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
    return report ? [{ label, description, reportId: report.id }] : []
  })
}
