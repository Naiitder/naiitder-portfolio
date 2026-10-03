import type { Lang, ProjectItem } from './data'

export default function ProjectMedia({
  project,
  lang,
}: {
  project: ProjectItem
  lang: Lang
}) {
  const cover = project.cover || project.gallery?.[0]
  if (cover)
    return (
      <img
        className="project-real-media"
        src={cover}
        alt={`${lang === 'es' ? 'Captura de' : 'Screenshot of'} ${project.title}`}
        loading="lazy"
      />
    )
  return (
    <div className={`project-placeholder placeholder-${project.n}`}>
      <span className="placeholder-tech">{project.tech.join(' / ')}</span>
      <strong>{project.title}</strong>
      <span className="placeholder-note">
        {lang === 'es' ? 'Capturas próximamente' : 'Screenshots coming soon'}
      </span>
    </div>
  )
}
