// Composant image robuste avec fallback CSS si le chargement échoue
const categoryGradients = {
  'economie': 'linear-gradient(135deg, #1e3a5f 0%, #2d6a4f 100%)',
  'politique': 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
  'culture': 'linear-gradient(135deg, #4a0e8f 0%, #c0392b 100%)',
  'sport': 'linear-gradient(135deg, #1a472a 0%, #2d6a4f 100%)',
  'société': 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)',
  'default': 'linear-gradient(135deg, #0f172a 0%, #334155 100%)'
};

export function ArticleImage({ src, alt, category = '', className = '' }) {
  const gradient = categoryGradients[category?.toLowerCase()] || categoryGradients['default'];

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        e.target.onerror = null; // évite boucle infinie
        // Crée un canvas coloré comme fallback
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 500;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 800, 500);
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(1, '#334155');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 800, 500);
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(category?.toUpperCase() || 'SHINY MÉDIA', 400, 260);
        e.target.src = canvas.toDataURL();
      }}
    />
  );
}

export default ArticleImage;
