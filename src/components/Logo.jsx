export default function Logo({ className = '', style = {} }) {
  const logoSrc = `${import.meta.env.BASE_URL}logo.webp`;
  return (
    <img
      src={logoSrc}
      alt="SHINY MÉDIA"
      className={`object-cover select-none ${className}`}
      style={style}
      loading="eager"
      decoding="async"
    />
  );
}
