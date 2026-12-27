/**
 * The opening is a short film, rendered in Blender: my logo on a closed laptop, the lid
 * opens, my work flies out, and the camera flies into the screen, which shows the lock
 * screen's own picture. An upright screen gets its own, taller film.
 * Its first frame is in the first HTML. Startup plays it once the page has settled.
 */
export const FILM_S = 218 / 60;

// The letters of components/icons/glyphs.tsx as outlines, for when nothing should move.
const LOGO = "M15.041 4.505A8.45 8.45 0 1 0 16.65 11.513V8.5H8.8V11.4H13.682A5.55 5.55 0 1 1 12.759 6.295ZM17.9 17V.09L24.8 9.712 31.7 .09V17H28.8V9.11L24.8 14.688 20.8 9.11V17Z";

// As plain HTML, because React leaves `muted` out of the first HTML and browsers only start silent films.
// gmFilm is in app/layout.tsx. The script only runs in the first HTML, and Startup does it after that.
const FILM = '<video muted playsinline preload="auto" disablepictureinpicture tabindex="-1"></video><script>window.gmFilm&&gmFilm(document.querySelector(".op-film video"))</script>';

export function Opening() {
  return (
    <div className="op-room" role="progressbar" aria-label="Starting up">
      <svg viewBox="-1 -1 34 20" className="op-still" fill="#fff"><path d={LOGO} /></svg>
      <div className="op-film" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FILM }} />
    </div>
  );
}
