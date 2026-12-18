import "./KoalaArt.css";

/** Decorative koala + math symbols illustration used in green sidebar promo cards. */
function KoalaArt() {
  return (
    <div className="koala-art" aria-hidden="true">
      <span className="orbit one" />
      <span className="orbit two" />
      <span className="koala">
        <i className="ear left" />
        <i className="ear right" />
        <b>
          ••<small />
        </b>
      </span>
      <span className="math m1">π</span>
      <span className="math m2">∑</span>
      <span className="math m3">01</span>
    </div>
  );
}

export default KoalaArt;
