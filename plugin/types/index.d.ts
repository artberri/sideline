export type Glyphs = 'nerd' | 'plain'

export type BranchStatus = {
	conflicted: number
	stashed: boolean
	deleted: number
	renamed: number
	modified: number
	staged: number
	untracked: number
	ahead: number
	behind: number
}

export type FileStatus = 'added' | 'modified' | 'deleted' | 'renamed' | 'conflicted'

export type LineCounts = { added: number; deleted: number; isBinary: boolean }

export type ChangedFile = LineCounts & { path: string; status: FileStatus; isUntracked: boolean }

// A recent commit, listed while nothing is changed: its short hash, subject, and commit time in ms.
export type Commit = { sha: string; subject: string; time: number }

// A commit opened in the changes box: the files it changed, shown as the tree in place of the working changes.
export type CommitView = { sha: string; subject: string; files: ChangedFile[] }

// Why no repo is shown, when it isn't just that there is none: `SIDELINE_REPO` names a folder that isn't in one, or the
// session's folder holds several.
export type RepoProblem = { kind: 'named'; value: string } | { kind: 'several' }

export type Snapshot =
	| { kind: 'loading' }
	| { kind: 'none'; problem?: RepoProblem }
	| {
			kind: 'repo'
			root: string
			branch: string
			isDetached: boolean
			status: BranchStatus
			files: ChangedFile[]
			// The most recent commits, read only while `files` is empty.
			commits: Commit[]
	  }

// A file Claude is editing (`running`) or just finished editing (`done`, shown as a flash until it expires), by
// absolute path.
export type ActiveEdit = { id: string; path: string; state: 'running' | 'done'; isNewFile: boolean }

// The open file's diff against HEAD: unified hunks, or empty for a binary file.
export type FileDiff = { path: string; hunks: string }

// A Bash command in the pane's log of the last few, by its tool_use_id: still running, finished, or failed (an error,
// a refusal or an interruption), with what it printed once it ended (absent while it runs, and on a refusal).
export type LoggedCommand = {
	id: string
	command: string
	state: 'running' | 'done' | 'failed'
	output?: CommandOutput
}

// What a logged command printed, each stream cleaned for the pane and cut to its first lines: a failed command's
// error text, the output and exit code as the model read it, is its `stderr`.
export type CommandOutput = { stdout: string; stderr: string }

// What Claude is doing, as the pane's title shows it: working through a turn, waiting on the person's answer to a
// question or a plan, or waiting for a prompt.
export type TurnState = 'idle' | 'working' | 'waiting'

// What the session box shows, each null until Claude Code has reported it: the main loop's model id and effort, the
// context used and the 5-hour and 7-day usage, in percent.
export type SessionReadings = {
	model: string | null
	effort: string | null
	context: number | null
	fiveHour: number | null
	sevenDay: number | null
}

// The selected row: its id, and its index so the selection can fall to the nearest row when it leaves the tree.
export type Cursor = { id: string; index: number }

declare module 'claude-code' {
	interface PluginState {
		sideline: {
			snapshot: Snapshot
			glyphs: Glyphs
			edits: ActiveEdit[]
			selected: string | null
			diff: FileDiff | null
			cursor: Cursor | null
			commands: LoggedCommand[]
			openCommand: string | null
			changesOffset: number
			focusedCommand: string | null
			viewing: CommitView | null
			// The person closed the pane (its mark, ctrl+x x, /sideline); it stays closed through a reload of the mod.
			isPaneClosed: boolean
			// The mod opened the pane and nobody has closed it since.
			isPaneOpen: boolean
			session: SessionReadings
			turn: TurnState
		}
	}
}
