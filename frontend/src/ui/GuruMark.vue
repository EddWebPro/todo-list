<script setup lang="ts">
import { computed } from 'vue'
import guruApart from '@/assets/images/guru.png'
import guruTogether from '@/assets/images/active_guru.png'

const props = withDefaults(defineProps<{ size?: number }>(), { size: 50 })

const boxStyle = computed(() => ({ width: `${props.size}px`, height: `${props.size}px` }))
</script>

<template>
  <!--
    Your cartoon guru, animated on hover by crossfading your two drawings:
      guru.png         — hands apart (default)
      active_guru.png  — hands together / namaste (on hover)
    The frames converge toward the centre during a slow ease-in-out dissolve, so
    it reads as the guru smoothly bringing his hands together.
  -->
  <span class="guru" :style="boxStyle">
    <img class="frame frame-apart" :src="guruApart" alt="Guru" />
    <img class="frame frame-together" :src="guruTogether" alt="" aria-hidden="true" />
  </span>
</template>

<style scoped>
.guru {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
}
.frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform-origin: center;
  /* slow, gentle, symmetric easing (easeInOutSine) — smooth both ways */
  transition:
    opacity 0.9s cubic-bezier(0.45, 0, 0.55, 1),
    transform 0.9s cubic-bezier(0.45, 0, 0.55, 1);
}
.frame-together {
  opacity: 0;
  transform: scaleX(1.08);
}
.guru:hover .frame-apart {
  opacity: 0;
  transform: scaleX(0.8);
}
.guru:hover .frame-together {
  opacity: 1;
  transform: scaleX(1);
}

@media (prefers-reduced-motion: reduce) {
  .frame {
    transition: none;
  }
  .frame-together,
  .guru:hover .frame-apart {
    transform: none;
  }
}
</style>
