import type { RepoProblem } from '../types'

// What the search needs from the engine; register.tsx builds it, as it does `Git`.
export type Folders = {
	// The entries directly in a folder, or none for one that can't be listed.
	list: (path: string) => Promise<readonly { name: string; kind: 'file' | 'dir' | 'other' }[]>
	exists: (path: string) => Promise<boolean>
}

// The repos directly in a folder: its subfolders, linked ones included, that hold a `.git` (a file in a worktree or a
// submodule).
export async function reposIn(folders: Folders, folder: string): Promise<string[]> {
	const base = folder.endsWith('/') ? folder : `${folder}/`
	const inside = (await folders.list(folder))
		.filter((entry) => entry.kind !== 'file' && entry.name !== '.git')
		.map((entry) => `${base}${entry.name}`)
	const isRepo = await Promise.all(inside.map((path) => folders.exists(`${path}/.git`)))
	return inside.filter((_, index) => isRepo[index])
}

// The folder `SIDELINE_REPO` names: absolute, under the home folder (`~`, which no shell expands in a settings file), or
// relative to the session's folder.
export function namedFolder(value: string, cwd: string, home: string): string {
	if (value.startsWith('/')) return value
	if (value === '~' || value.startsWith('~/')) return `${home}${value.slice(1)}`
	return `${cwd}/${value}`
}

// What `CHANGES` says when there is no repo to show, a line each.
export function noRepoLines(problem: RepoProblem | undefined): string[] {
	if (problem?.kind === 'several') return ['Several git repositories here:', 'set SIDELINE_REPO to one of them']
	if (problem?.kind === 'named') return ['SIDELINE_REPO is not a git repo:', problem.value]
	return ['Not a git repository']
}
