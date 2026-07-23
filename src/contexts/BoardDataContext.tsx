import { createContext, useContext, type ReactNode } from 'react'
import { useTasks } from '../hooks/useTasks'
import { useLabels } from '../hooks/useLabels'
import { useTeamMembers } from '../hooks/useTeamMembers'
import { useTaskRelations } from '../hooks/useTaskRelations'

/**
 * Single shared instance of every board-scoped data hook. Board, the
 * sidebar, every widget, and the task detail panel all read from this
 * one context instead of each calling useTasks()/useLabels()/etc.
 * independently — which would otherwise mean N separate fetches and N
 * copies of local state that can drift out of sync with each other.
 */
type BoardDataValue = ReturnType<typeof useTasks> &
  Pick<ReturnType<typeof useLabels>, 'labels' | 'createLabel' | 'deleteLabel'> & {
    labelsLoading: boolean
  } & Pick<ReturnType<typeof useTeamMembers>, 'members' | 'addMember' | 'removeMember'> & {
    membersLoading: boolean
  } & Pick<ReturnType<typeof useTaskRelations>, 'labelIdsForTask' | 'memberIdsForTask' | 'toggleLabel' | 'toggleAssignee'>

const BoardDataContext = createContext<BoardDataValue | undefined>(undefined)

export function BoardDataProvider({ children }: { children: ReactNode }) {
  const tasksApi = useTasks()
  const { labels, loading: labelsLoading, createLabel, deleteLabel } = useLabels()
  const { members, loading: membersLoading, addMember, removeMember } = useTeamMembers()
  const { labelIdsForTask, memberIdsForTask, toggleLabel, toggleAssignee } = useTaskRelations()

  const value: BoardDataValue = {
    ...tasksApi,
    labels,
    labelsLoading,
    createLabel,
    deleteLabel,
    members,
    membersLoading,
    addMember,
    removeMember,
    labelIdsForTask,
    memberIdsForTask,
    toggleLabel,
    toggleAssignee,
  }

  return <BoardDataContext.Provider value={value}>{children}</BoardDataContext.Provider>
}

export function useBoardData() {
  const ctx = useContext(BoardDataContext)
  if (!ctx) throw new Error('useBoardData must be used within BoardDataProvider')
  return ctx
}
