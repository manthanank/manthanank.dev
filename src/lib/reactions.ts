/** Shared client-side view counter and reaction button initialization. */
export function initViewCounters(): void {
  const viewCounters = document.querySelectorAll('.view-counter');
  viewCounters.forEach(async (counter) => {
    if ((counter as HTMLElement).dataset.viewsBound === 'true') return;
    (counter as HTMLElement).dataset.viewsBound = 'true';

    const id = counter.id.replace('view-counter-', '');
    const textEl = counter.querySelector('.view-count-text');
    if (!id || !textEl) return;

    try {
      const storageKey = `viewed_${id}`;
      const hasViewed = sessionStorage.getItem(storageKey);
      const method = hasViewed ? 'GET' : 'POST';

      const res = await fetch(`/api/views/${encodeURIComponent(id)}`, { method });
      if (!res.ok) throw new Error('View count fetch failed');
      const data = await res.json();

      if (!hasViewed) {
        sessionStorage.setItem(storageKey, 'true');
      }

      textEl.textContent = `${data.views ?? data.count ?? 0} views`;
    } catch {
      textEl.textContent = '0 views';
    } finally {
      textEl.classList.remove('skeleton');
    }
  });
}

export function initLikeButtons(): void {
  const likeBtns = document.querySelectorAll('.like-btn');
  likeBtns.forEach(async (btn) => {
    const el = btn as HTMLElement;
    if (el.dataset.likeBound === 'true') return;
    el.dataset.likeBound = 'true';

    const id = btn.id.replace('like-btn-', '');
    const countEl = btn.querySelector('.like-count');
    const icon = btn.querySelector('.heart-icon');
    if (!id || !countEl || !icon) return;

    const storageKey = `liked_${id}`;
    let isLiked = localStorage.getItem(storageKey) === 'true';

    const applyVisual = (liked: boolean) => {
      if (liked) {
        btn.classList.add('liked');
        icon.setAttribute('fill', 'var(--color-primary)');
        icon.setAttribute('stroke', 'var(--color-primary)');
      } else {
        btn.classList.remove('liked');
        icon.setAttribute('fill', 'none');
        icon.setAttribute('stroke', 'currentColor');
      }
    };

    try {
      const res = await fetch(`/api/likes/${encodeURIComponent(id)}`);
      if (res.ok) {
        const data = await res.json();
        countEl.textContent = String(data.likes ?? 0);
      } else {
        countEl.textContent = '0';
      }
    } catch {
      countEl.textContent = '0';
    }

    applyVisual(isLiked);

    let isLiking = false;
    btn.addEventListener('click', async () => {
      if (isLiking) return;
      isLiking = true;

      isLiked = !isLiked;
      localStorage.setItem(storageKey, String(isLiked));

      const currentLikes = parseInt(countEl.textContent || '0', 10) || 0;
      if (isLiked) {
        countEl.textContent = String(currentLikes + 1);
        applyVisual(true);
        el.style.transform = 'scale(1.2)';
        setTimeout(() => {
          el.style.transform = 'scale(1)';
        }, 150);
      } else {
        countEl.textContent = String(Math.max(0, currentLikes - 1));
        applyVisual(false);
      }

      try {
        const res = await fetch(`/api/likes/${encodeURIComponent(id)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: isLiked ? 'like' : 'unlike' }),
        });
        if (!res.ok) throw new Error('Like request failed');
        const data = await res.json();
        countEl.textContent = String(data.likes ?? 0);
      } catch {
        isLiked = !isLiked;
        localStorage.setItem(storageKey, String(isLiked));
        countEl.textContent = String(currentLikes);
        applyVisual(isLiked);
      } finally {
        isLiking = false;
      }
    });
  });
}
