import type { Project, CurrentPage } from '../types'

interface AuthorPageProps {
  author: string
  projects: Project[]
  onNavigate: (page: CurrentPage) => void
}

function hash(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  return Math.abs(h)
}

function fallbackThumbnail(project: Project): string {
  const seed = encodeURIComponent(`${project.author}-${project.name}`)
  return `https://picsum.photos/seed/${seed}/600/400`
}

export function projectThumbnail(project: Project): string {
  if (project.thumbnail) {
    // GitHub blob pages are HTML; use the raw file instead
    const raw = project.thumbnail.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/(.+)$/)
    return raw ? `https://raw.githubusercontent.com/${raw[1]}/${raw[2]}` : project.thumbnail
  }
  return fallbackThumbnail(project)
}

export function AuthorPage({ author, projects, onNavigate }: AuthorPageProps) {
  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden w-full">
      <div className="max-w-7xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-12">{author}'s portfolio</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-16 gap-y-20 pb-12">
          {projects.map(project => {
            const h = hash(project.name)
            const tilt = (h % 9) - 4
            const offset = (h >> 4) % 20 - 10
            return (
              <div
                key={project.name}
                style={{ transform: `rotate(${tilt}deg) translateY(${offset}px)` }}
              >
                <button
                  onClick={() => project.pages[0] && onNavigate({ type: 'project', project })}
                  className="relative block w-full text-left bg-zinc-900 p-2 pb-1 shadow-lg shadow-black/60 cursor-pointer transition-transform duration-200 hover:scale-105"
                >
                <img
                  src="/thumbtack.png"
                  alt=""
                  className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] z-10 pointer-events-none"
                />
                <div className="relative aspect-[3/2] overflow-hidden bg-muted">
                  <img
                    src={projectThumbnail(project)}
                    alt={project.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const fallback = fallbackThumbnail(project)
                      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white text-lg font-bold truncate">
                    {project.name}
                  </div>
                </div>
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
