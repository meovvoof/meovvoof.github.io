import { execSync } from 'node:child_process';
import { formatFullDate } from './posts';

export interface BuildInfo {
	gitSha: string;
	buildDate: string;
}

/**
 * Returns the current Git short commit SHA and formatted build date.
 */
export function getBuildInfo(): BuildInfo {
	let gitSha = 'main';
	try {
		gitSha = execSync('git rev-parse --short HEAD', { encoding: 'utf-8' }).trim() || 'main';
	} catch {
		gitSha = 'main';
	}

	return {
		gitSha,
		buildDate: formatFullDate(new Date()),
	};
}
