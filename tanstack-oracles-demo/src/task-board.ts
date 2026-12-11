export interface Task {
  id: string
  priority: number
  completed: boolean
}

/**
 * Maintains an ordered top-K view of open tasks (highest priority first,
 * tie-broken by ascending id). Keeps a cached sorted list to avoid re-sorting
 * on every read.
 */
export class TaskBoard {
  private tasks = new Map<string, Task>()
  private dirty = true
  private cachedOpen: Array<string> = []

  add(id: string, priority: number): void {
    this.tasks.set(id, { id, priority, completed: false })
    this.dirty = true
  }

  complete(id: string): void {
    const task = this.tasks.get(id)
    if (!task || task.completed) return
    task.completed = true
    this.dirty = true
  }

  reopen(id: string): void {
    const task = this.tasks.get(id)
    if (!task || !task.completed) return
    task.completed = false
    this.dirty = true
  }

  setPriority(id: string, priority: number): void {
    const task = this.tasks.get(id)
    if (!task || task.priority === priority) return
    task.priority = priority
    this.dirty = true
  }

  topOpen(limit: number): Array<string> {
    if (this.dirty) {
      this.cachedOpen = [...this.tasks.values()]
        .filter((t) => !t.completed)
        .sort((a, b) =>
          b.priority !== a.priority
            ? b.priority - a.priority
            : a.id < b.id
              ? -1
              : a.id > b.id
                ? 1
                : 0,
        )
        .map((t) => t.id)
      this.dirty = false
    }
    return this.cachedOpen.slice(0, Math.max(0, limit))
  }
}
