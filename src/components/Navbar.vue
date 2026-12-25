<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { Menu, X } from '@lucide/vue';
import { useTheme } from '@/composables/useTheme';
import { useScrollLock } from '@/composables/useScrollLock';

const route = useRoute();
const { colorTheme, COLOR_THEMES, setColorTheme, typoTheme, TYPO_THEMES, setTypoTheme } = useTheme();

const isMobileMenuOpen = ref(false);
useScrollLock(isMobileMenuOpen);

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
};
</script>

<template>
  <header class="sticky top-0 z-50 backdrop-blur-md bg-[var(--color-bg-void)]/90 border-b border-[var(--color-muted)]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
      <!-- Brand / Title -->
      <router-link to="/" class="flex items-center gap-3 shrink-0 group cursor-pointer" @click="closeMobileMenu">
        <div class="w-3 h-3 bg-[var(--color-primary)] rotate-45 shadow-[0_0_10px_var(--color-primary-glow)] group-hover:scale-125 transition-transform duration-200"></div>
        <span class="tracking-[0.2em] text-sm sm:text-base font-bold text-glow uppercase text-[var(--color-primary)] font-display">
          RED TTY
        </span>
      </router-link>

      <!-- Desktop Navigation Links -->
      <nav class="hidden md:flex items-center gap-2 lg:gap-6 text-xs tracking-[0.14em] text-[var(--color-secondary)] uppercase font-code shrink-0">
        <router-link
          to="/"
          :class="[
            'px-2 py-1 transition-colors hover:text-[var(--color-primary)] shrink-0 cursor-pointer',
            route.path === '/' ? 'text-[var(--color-primary)] font-bold text-glow' : '',
          ]"
        >
          01.HOME
        </router-link>

        <router-link
          to="/playground"
          :class="[
            'px-2 py-1 transition-colors hover:text-[var(--color-primary)] shrink-0 cursor-pointer',
            route.path.startsWith('/playground') ? 'text-[var(--color-primary)] font-bold text-glow' : '',
          ]"
        >
          02.PLAYGROUND
        </router-link>

        <router-link
          to="/missions"
          :class="[
            'px-2 py-1 transition-colors hover:text-[var(--color-primary)] shrink-0 cursor-pointer',
            route.path === '/missions' ? 'text-[var(--color-primary)] font-bold text-glow' : '',
          ]"
        >
          03.MISSIONS
        </router-link>

        <router-link
          to="/about"
          :class="[
            'px-2 py-1 transition-colors hover:text-[var(--color-primary)] shrink-0 cursor-pointer',
            route.path === '/about' ? 'text-[var(--color-primary)] font-bold text-glow' : '',
          ]"
        >
          04.ABOUT
        </router-link>
      </nav>

      <!-- Right Actions: Typo Picker FIRST + Color Theme Picker SECOND -->
      <div class="flex items-center gap-2 sm:gap-4 shrink-0">
        <!-- 1. TYPOGRAPHY SET WIDGET (FIRST) -->
        <div class="hidden lg:flex items-center gap-1 p-1 bg-[var(--color-bg-void)] border border-[var(--color-muted)] chamfer-sm text-[10px] shrink-0">
          <button
            v-for="ty in TYPO_THEMES"
            :key="ty.id"
            type="button"
            :title="`Font Set: ${ty.label}`"
            :class="[
              'w-16 py-0.5 text-center uppercase transition-all duration-150 cursor-pointer chamfer-sm shrink-0 font-code',
              typoTheme === ty.id
                ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border border-[var(--color-primary)] font-bold text-glow'
                : 'text-[var(--color-subtle)] hover:text-[var(--color-primary)] border border-transparent',
            ]"
            @click="setTypoTheme(ty.id)"
          >
            {{ ty.id }}
          </button>
        </div>

        <!-- 2. COLOR THEME PALETTE WIDGET (SECOND) -->
        <div class="hidden md:flex items-center gap-1.5 shrink-0" title="Select Color Scheme">
          <button
            v-for="t in COLOR_THEMES"
            :key="t.id"
            type="button"
            :title="`Switch to ${t.label}`"
            :class="[
              'w-5 h-5 rounded-xs transition-all duration-150 cursor-pointer flex items-center justify-center relative shrink-0',
              colorTheme === t.id
                ? 'scale-110 shadow-[0_0_10px_var(--color-primary-glow)] ring-1 ring-[var(--color-primary)]'
                : 'opacity-60 hover:opacity-100',
            ]"
            :style="{ backgroundColor: t.hex }"
            @click="setColorTheme(t.id)"
          >
            <span v-if="colorTheme === t.id" class="w-1.5 h-1.5 bg-[var(--color-bg-void)] rounded-full"></span>
          </button>
        </div>

        <!-- Mobile Menu Toggle Button -->
        <button
          type="button"
          class="md:hidden p-2 text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] transition-colors chamfer-sm border border-[var(--color-muted)] cursor-pointer shrink-0"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <X v-if="isMobileMenuOpen" class="w-5 h-5" />
          <Menu v-else class="w-5 h-5" />
        </button>
      </div>
    </div>
  </header>

  <!-- FULL-SCREEN MOBILE OVERLAY -->
  <Teleport to="body">
    <Transition name="fade-slide">
      <div
        v-if="isMobileMenuOpen"
        class="fixed inset-0 z-[999] bg-[var(--color-bg-void)]/98 backdrop-blur-lg p-6 flex flex-col justify-between overflow-y-auto overscroll-contain font-code text-xs tracking-[0.14em]"
        @wheel.self.prevent
        @touchmove.self.prevent
      >
        <!-- Mobile Drawer Header -->
        <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-4">
          <router-link to="/" class="flex items-center gap-3 cursor-pointer" @click="closeMobileMenu">
            <div class="w-3 h-3 bg-[var(--color-primary)] rotate-45 shadow-[0_0_10px_var(--color-primary-glow)]"></div>
            <span class="tracking-[0.2em] text-sm sm:text-base font-bold text-glow uppercase text-[var(--color-primary)] font-display">
              RED TTY
            </span>
          </router-link>

          <button
            type="button"
            class="p-2 text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] transition-colors chamfer-sm border border-[var(--color-muted)] cursor-pointer"
            @click="isMobileMenuOpen = false"
          >
            <X class="w-6 h-6" />
          </button>
        </div>

        <!-- Main Navigation Links -->
        <div class="py-6 space-y-3">
          <router-link
            to="/"
            class="block p-3.5 border border-[var(--color-muted)] text-[var(--color-primary)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] chamfer-sm cursor-pointer font-bold text-sm"
            @click="closeMobileMenu"
          >
            01. HOME
          </router-link>

          <router-link
            to="/playground"
            class="block p-3.5 border border-[var(--color-muted)] text-[var(--color-primary)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] chamfer-sm cursor-pointer font-bold text-sm"
            @click="closeMobileMenu"
          >
            02. PLAYGROUND
          </router-link>

          <router-link
            to="/missions"
            class="block p-3.5 border border-[var(--color-muted)] text-[var(--color-primary)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] chamfer-sm cursor-pointer font-bold text-sm"
            @click="closeMobileMenu"
          >
            03. MISSIONS
          </router-link>

          <router-link
            to="/about"
            class="block p-3.5 border border-[var(--color-muted)] text-[var(--color-primary)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] chamfer-sm cursor-pointer font-bold text-sm"
            @click="closeMobileMenu"
          >
            04. ABOUT
          </router-link>
        </div>

        <!-- Theme Controls at Bottom of Full-Screen Mobile Drawer -->
        <div class="border-t border-[var(--color-muted)] pt-5 space-y-4">
          <!-- COLOR PALETTE (MOBILE HAMBURGER - FIRST) -->
          <div class="flex items-center justify-between">
            <span class="text-[var(--color-subtle)] text-xs">COLOR PALETTE:</span>
            <div class="flex items-center gap-2">
              <button
                v-for="t in COLOR_THEMES"
                :key="t.id"
                type="button"
                :title="`Switch to ${t.label}`"
                :class="[
                  'w-7 h-7 rounded-xs transition-all duration-150 cursor-pointer flex items-center justify-center relative shrink-0',
                  colorTheme === t.id
                    ? 'scale-110 shadow-[0_0_10px_var(--color-primary-glow)] ring-1 ring-[var(--color-primary)]'
                    : 'opacity-60 hover:opacity-100',
                ]"
                :style="{ backgroundColor: t.hex }"
                @click="setColorTheme(t.id)"
              >
                <span v-if="colorTheme === t.id" class="w-2 h-2 bg-[var(--color-bg-void)] rounded-full"></span>
              </button>
            </div>
          </div>

          <!-- TYPOGRAPHY SETS (MOBILE HAMBURGER - SECOND) -->
          <div class="flex items-center justify-between">
            <span class="text-[var(--color-subtle)] text-xs">FONT:</span>
            <div class="flex items-center gap-1.5 ml-1 flex-wrap">
              <button
                v-for="ty in TYPO_THEMES"
                :key="ty.id"
                type="button"
                :class="[
                  'px-2.5 py-1.5 text-center text-[10px] font-code border border-[var(--color-muted)] chamfer-sm uppercase cursor-pointer min-w-[76px]',
                  typoTheme === ty.id ? 'border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary-dim)] font-bold' : 'text-[var(--color-subtle)]',
                ]"
                @click="setTypoTheme(ty.id)"
              >
                {{ ty.id }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
