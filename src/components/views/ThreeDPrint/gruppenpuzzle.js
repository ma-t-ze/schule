// Gruppeneinteilung für das Gruppenpuzzle 3D-Druckverfahren.
export const TOPICS = ['FDM', 'SLA', 'SLS']

// Teilt die Klasse in Stammgruppen mit mindestens drei Personen; jede Person bekommt eine Expertenrolle.
export function createStammGroups(studentCount) {
  const groupCount = Math.floor(studentCount / 3)
  const baseSize = Math.floor(studentCount / groupCount)
  let rest = studentCount % groupCount

  return Array.from({ length: groupCount }, (_, index) => {
    const size = baseSize + (rest > 0 ? 1 : 0)
    if (rest > 0) rest -= 1

    const rawRoles = Array.from({ length: size }, (_, i) => TOPICS[i % TOPICS.length])
    const roleCounts = rawRoles.reduce((acc, r) => ({ ...acc, [r]: (acc[r] || 0) + 1 }), {})
    const roleOccurrence = {}
    const members = rawRoles.map(role => {
      if (roleCounts[role] > 1) {
        roleOccurrence[role] = (roleOccurrence[role] || 0) + 1
        return { label: `${index + 1}-${role}-${roleOccurrence[role] === 1 ? 'A' : 'B'}`, role }
      }
      return { label: `${index + 1}-${role}`, role }
    })

    return { id: index + 1, size, members }
  })
}

// Bildet je Thema Expertengruppen mit höchstens vier Personen aus möglichst verschiedenen Stammgruppen.
export function createExpertGroups(groups) {
  const byRole = { FDM: [], SLA: [], SLS: [] }

  for (const group of groups) {
    for (const member of group.members) {
      byRole[member.role].push({ label: member.label, stamm: group.id })
    }
  }

  return TOPICS.flatMap(topic => {
    const allMembers = byRole[topic]
    const groupCount = Math.ceil(allMembers.length / 4)
    const baseSize = Math.floor(allMembers.length / groupCount)
    let rest = allMembers.length % groupCount

    // Interleave members from different Stammgruppen via round-robin
    const byStamm = {}
    for (const m of allMembers) {
      if (!byStamm[m.stamm]) byStamm[m.stamm] = []
      byStamm[m.stamm].push(m)
    }
    const queues = Object.values(byStamm)
    const interleaved = []
    while (interleaved.length < allMembers.length) {
      for (const q of queues) {
        if (q.length > 0) interleaved.push(q.shift())
      }
    }

    let offset = 0
    return Array.from({ length: groupCount }, (_, i) => {
      const size = baseSize + (rest > 0 ? 1 : 0)
      if (rest > 0) rest--
      const slice = interleaved.slice(offset, offset + size)
      offset += size
      return { id: `${topic}-${i + 1}`, topic, members: slice.map(m => m.label) }
    })
  })
}
