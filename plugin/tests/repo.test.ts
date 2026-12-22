import { expect, test } from 'claude-code/testing'
import { namedFolder, reposIn } from '../hooks/repo'

test('namedFolder reads an absolute path, one under ~, or one in the session folder', () => {
	expect(namedFolder('/src/app', '/work', '/home/me')).toBe('/src/app')
	expect(namedFolder('~/app', '/work', '/home/me')).toBe('/home/me/app')
	expect(namedFolder('app', '/work', '/home/me')).toBe('/work/app')
	expect(namedFolder('../app', '/work', '/home/me')).toBe('/work/../app')
})

test('reposIn finds the folders and links with a .git, one level down', async () => {
	const repos = await reposIn(
		{
			list: async () => [
				{ name: 'app', kind: 'dir' },
				{ name: 'linked', kind: 'other' },
				{ name: 'docs', kind: 'dir' },
				{ name: 'notes.md', kind: 'file' },
			],
			exists: async (path) => ['/work/app/.git', '/work/linked/.git'].includes(path),
		},
		'/work',
	)
	expect(repos).toEqual(['/work/app', '/work/linked'])
})
