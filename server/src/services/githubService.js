import { env } from '../config/env.js';
import { getProfile } from './profileService.js';

const CACHE_TTL_MS = 15 * 60 * 1000;
const GITHUB_TIMEOUT_MS = 8000;

let cachedEntry = null;

export function resetGithubCache() {
  cachedEntry = null;
}

export function extractGithubUsername(githubUrl) {
  if (typeof githubUrl !== 'string' || !githubUrl.trim()) {
    return '';
  }
  try {
    const parsed = new URL(githubUrl.trim());
    if (!parsed.hostname.toLowerCase().includes('github.com')) {
      return '';
    }
    const segment = parsed.pathname.split('/').filter(Boolean)[0] || '';
    return /^[a-zA-Z0-9-]+$/.test(segment) ? segment : '';
  } catch {
    return '';
  }
}

async function fetchGithubJson(url, fetchImpl = fetch) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), GITHUB_TIMEOUT_MS);

  try {
    const response = await fetchImpl(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'uttkarsh-portfolio-server/1.0',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      const err = new Error(`GitHub API returned status ${response.status}`);
      err.status = response.status;
      throw err;
    }

    return await response.json();
  } finally {
    clearTimeout(timerId);
  }
}

function summarizeLanguages(repos) {
  const counts = new Map();
  for (const repo of repos) {
    if (typeof repo?.language === 'string' && repo.language.trim()) {
      const lang = repo.language.trim();
      counts.set(lang, (counts.get(lang) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
}

function mapRecentEvents(events) {
  if (!Array.isArray(events)) return [];
  return events.slice(0, 8).map((ev) => ({
    id: String(ev.id || `${ev.type}-${ev.created_at}`),
    type: ev.type || 'Activity',
    repo: ev.repo?.name || '',
    createdAt: ev.created_at || null,
  }));
}

/**
 * Fetches public GitHub data (profile, public repos, language breakdown, recent public events)
 * with no token and caches the result for 15 minutes.
 */
export async function getGithubProgress({
  usernameOverride = '',
  fetchImpl = fetch,
  profileLoader = getProfile,
} = {}) {
  let username = usernameOverride?.trim() || env.githubUsername;

  if (!username) {
    try {
      const profile = await profileLoader();
      username = extractGithubUsername(profile?.social?.github);
    } catch {
      username = '';
    }
  }

  if (!username) {
    return {
      available: false,
      reason: 'GitHub username is not configured.',
      fetchedAt: new Date().toISOString(),
      stale: false,
      profile: null,
      repositories: [],
      languages: [],
      recentActivity: [],
      contributionsNote: 'Not available',
      commitsNote: 'Not available',
    };
  }

  const now = Date.now();
  if (
    !usernameOverride &&
    cachedEntry &&
    cachedEntry.username === username &&
    now - cachedEntry.timestamp < CACHE_TTL_MS
  ) {
    return cachedEntry.data;
  }

  try {
    const encoded = encodeURIComponent(username);
    const [userJson, reposJson, eventsJson] = await Promise.all([
      fetchGithubJson(`https://api.github.com/users/${encoded}`, fetchImpl),
      fetchGithubJson(
        `https://api.github.com/users/${encoded}/repos?per_page=100&sort=pushed`,
        fetchImpl
      ),
      fetchGithubJson(`https://api.github.com/users/${encoded}/events/public?per_page=10`, fetchImpl).catch(
        () => []
      ),
    ]);

    const repoList = Array.isArray(reposJson) ? reposJson : [];
    const repositories = repoList.slice(0, 12).map((repo) => ({
      name: repo.name,
      description: repo.description || null,
      url: repo.html_url,
      language: repo.language || null,
      stars: Number(repo.stargazers_count || 0),
      forks: Number(repo.forks_count || 0),
      pushedAt: repo.pushed_at || null,
    }));

    const payload = {
      available: true,
      stale: false,
      fetchedAt: new Date().toISOString(),
      profile: {
        login: userJson.login,
        name: userJson.name || userJson.login,
        htmlUrl: userJson.html_url,
        publicRepos: Number(userJson.public_repos ?? repoList.length),
        followers: Number(userJson.followers ?? 0),
        following: Number(userJson.following ?? 0),
        createdAt: userJson.created_at || null,
      },
      repositories,
      languages: summarizeLanguages(repoList),
      recentActivity: mapRecentEvents(eventsJson),
      contributionsNote: 'Not available',
      commitsNote: 'Not available',
    };

    if (!usernameOverride) {
      cachedEntry = { username, timestamp: now, data: payload };
    }

    return payload;
  } catch (error) {
    if (!usernameOverride && cachedEntry && cachedEntry.username === username) {
      return {
        ...cachedEntry.data,
        stale: true,
      };
    }

    return {
      available: false,
      stale: false,
      reason: error?.message || 'Unable to reach GitHub right now.',
      fetchedAt: new Date().toISOString(),
      profile: null,
      repositories: [],
      languages: [],
      recentActivity: [],
      contributionsNote: 'Not available',
      commitsNote: 'Not available',
    };
  }
}
