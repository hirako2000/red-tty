import { watch, onUnmounted } from 'vue';

let activeLockCount = 0;

export function lockScroll() {
  activeLockCount++;
  if (activeLockCount === 1) {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }
}

export function unlockScroll() {
  activeLockCount = Math.max(0, activeLockCount - 1);
  if (activeLockCount === 0) {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
}

export function useScrollLock(isOpenRef) {
  let isCurrentlyLocked = false;

  const setLock = (shouldLock) => {
    if (shouldLock && !isCurrentlyLocked) {
      lockScroll();
      isCurrentlyLocked = true;
    } else if (!shouldLock && isCurrentlyLocked) {
      unlockScroll();
      isCurrentlyLocked = false;
    }
  };

  if (isOpenRef) {
    watch(
      isOpenRef,
      (val) => {
        setLock(!!val);
      },
      { immediate: true }
    );
  }

  onUnmounted(() => {
    setLock(false);
  });

  return {
    lock: () => setLock(true),
    unlock: () => setLock(false),
  };
}
