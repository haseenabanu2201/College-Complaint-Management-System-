import { CAMPUS_SCENES } from "../campus";

export default function CampusGallery({ limit = 8 }) {
  return (
    <section className="campus-gallery" aria-label="Campus photographs">
      {CAMPUS_SCENES.slice(0, limit).map((scene, index) => (
        <figure key={scene.src} style={{ animationDelay: `${index * 80}ms` }}>
          <img src={scene.src} alt={scene.title} />
          <figcaption>
            <strong>{scene.title}</strong>
            <span>{scene.caption}</span>
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
