(() => {
  if (matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
  let last = 0;
  addEventListener('pointermove', event => {
    const now = performance.now();
    if (now - last < 55) return;
    last = now;
    const spark = document.createElement('i');
    spark.className = 'cursor-spark';
    spark.style.left = `${event.clientX - 5}px`;
    spark.style.top = `${event.clientY - 5}px`;
    document.body.append(spark);
    setTimeout(() => spark.remove(), 700);
  }, { passive: true });
})();
