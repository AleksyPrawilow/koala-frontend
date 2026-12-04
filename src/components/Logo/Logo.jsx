import "./Logo.css";

/** KOALA logo: the koala mark drawn in CSS plus the name. */
function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark" aria-hidden="true">
        <i className="logo-ear left" />
        <i className="logo-ear right" />
        <span className="logo-face">
          <i className="logo-eye left" />
          <i className="logo-eye right" />
          <i className="logo-nose" />
        </span>
      </span>

      <span className="logo-copy">
        <strong>KOALA</strong>
        <small>Konkurs matematyczno-informatyczny</small>
      </span>
    </span>
  );
}

export default Logo;
