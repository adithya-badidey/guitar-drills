import type { LessonLink } from '../../../core/model';

const youtube = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const spotify = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}`;

export interface Rendered {
  readonly label: string;
  readonly links: readonly { readonly text: string; readonly url: string }[];
}

/** Turns a lesson's links into what the panel shows: a label and where it opens. */
export function render(link: LessonLink): Rendered {
  switch (link.kind) {
    case 'listen': {
      const q = link.label.replace(' – ', ' ');
      return {
        label: link.label,
        links: [
          { text: 'YouTube', url: youtube(q) },
          { text: 'Spotify', url: spotify(q) },
        ],
      };
    }
    case 'watch':
      return {
        label: link.label,
        links: [{ text: 'YouTube', url: 'url' in link ? link.url : youtube(link.query) }],
      };
    case 'read':
      return {
        label: link.label,
        links: [{ text: new URL(link.url).hostname.replace(/^www\./, ''), url: link.url }],
      };
  }
}
