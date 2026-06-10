<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";

const props = defineProps({
  isTyping: { type: Boolean, default: false },
  isPasswordActive: { type: Boolean, default: false },
  showPassword: { type: Boolean, default: false },
  passwordLength: { type: Number, default: 0 },
});

const stageRef = ref(null);
const purpleRef = ref(null);
const blackRef = ref(null);
const orangeRef = ref(null);
const yellowRef = ref(null);
const pointer = reactive({ x: 0, y: 0, moved: false });
const blink = reactive({ purple: false, black: false });
const purplePeeking = ref(false);
let purpleBlinkTimer = 0;
let blackBlinkTimer = 0;
let peekTimer = 0;
let peekEndTimer = 0;

const isShowingPassword = computed(() => props.passwordLength > 0 && props.showPassword);
const isHidingPassword = computed(
  () => props.isTyping && props.isPasswordActive && props.passwordLength > 0 && !props.showPassword,
);

function handlePointerMove(event) {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.moved = true;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function positionFor(elementRef) {
  const element = elementRef.value;
  if (!element || !pointer.moved) return { faceX: 0, faceY: 0, bodySkew: 0 };

  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 3;
  const dx = pointer.x - centerX;
  const dy = pointer.y - centerY;

  return {
    faceX: clamp(dx / 20, -15, 15),
    faceY: clamp(dy / 30, -10, 10),
    bodySkew: clamp(-dx / 25, -8, 8),
  };
}

const purplePos = computed(() => positionFor(purpleRef));
const blackPos = computed(() => positionFor(blackRef));
const orangePos = computed(() => positionFor(orangeRef));
const yellowPos = computed(() => positionFor(yellowRef));

const purpleStyle = computed(() => {
  const pos = purplePos.value;
  const typingPose = props.isTyping || isHidingPassword.value;
  return {
    height: isShowingPassword.value ? "400px" : typingPose ? "440px" : "400px",
    transform: isShowingPassword.value
      ? "skewX(0deg)"
      : typingPose
        ? `skewX(${pos.bodySkew - 12}deg) translateX(40px)`
        : `skewX(${pos.bodySkew}deg)`,
  };
});

const blackStyle = computed(() => {
  const pos = blackPos.value;
  return {
    transform: isShowingPassword.value
      ? "skewX(0deg)"
      : props.isTyping || isHidingPassword.value
        ? `skewX(${pos.bodySkew * 1.5}deg)`
        : `skewX(${pos.bodySkew}deg)`,
  };
});

function eyesStyle(baseX, baseY, pos, visibleX, visibleY) {
  if (isShowingPassword.value) return { left: `${visibleX}px`, top: `${visibleY}px` };
  return { left: `${baseX + pos.faceX}px`, top: `${baseY + pos.faceY}px` };
}

function pupilStyle(pos, forceX, forceY) {
  const x = isShowingPassword.value ? forceX : clamp(pos.faceX * 0.28, -5, 5);
  const y = isShowingPassword.value ? forceY : clamp(pos.faceY * 0.35, -5, 5);
  return { transform: `translate(${x}px, ${y}px)` };
}

function scheduleBlink(key) {
  const timer = window.setTimeout(() => {
    blink[key] = true;
    window.setTimeout(() => {
      blink[key] = false;
      scheduleBlink(key);
    }, 140);
  }, Math.random() * 4000 + 3000);

  if (key === "purple") purpleBlinkTimer = timer;
  if (key === "black") blackBlinkTimer = timer;
}

function schedulePeek() {
  window.clearTimeout(peekTimer);
  window.clearTimeout(peekEndTimer);
  purplePeeking.value = false;

  if (!isShowingPassword.value) return;

  peekTimer = window.setTimeout(() => {
    purplePeeking.value = true;
    peekEndTimer = window.setTimeout(() => {
      purplePeeking.value = false;
      schedulePeek();
    }, 750);
  }, Math.random() * 2200 + 1800);
}

onMounted(() => {
  window.addEventListener("pointermove", handlePointerMove);
  scheduleBlink("purple");
  scheduleBlink("black");
  schedulePeek();
});

onBeforeUnmount(() => {
  window.removeEventListener("pointermove", handlePointerMove);
  window.clearTimeout(purpleBlinkTimer);
  window.clearTimeout(blackBlinkTimer);
  window.clearTimeout(peekTimer);
  window.clearTimeout(peekEndTimer);
});
</script>

<template>
  <div ref="stageRef" class="characters-stage">
    <div ref="purpleRef" class="char char-purple" :style="purpleStyle">
      <div class="char-eyes" :style="eyesStyle(45, 40, purplePos, 20, 35)">
        <span class="eyeball" :class="{ blinking: blink.purple }">
          <span class="pupil small" :style="pupilStyle(purplePos, purplePeeking ? 4 : -4, purplePeeking ? 5 : -4)" />
        </span>
        <span class="eyeball" :class="{ blinking: blink.purple }">
          <span class="pupil small" :style="pupilStyle(purplePos, purplePeeking ? 4 : -4, purplePeeking ? 5 : -4)" />
        </span>
      </div>
    </div>

    <div ref="blackRef" class="char char-black" :style="blackStyle">
      <div class="char-eyes" :style="eyesStyle(26, 32, blackPos, 10, 28)">
        <span class="eyeball black-eye" :class="{ blinking: blink.black }">
          <span class="pupil tiny" :style="pupilStyle(blackPos, -4, -4)" />
        </span>
        <span class="eyeball black-eye" :class="{ blinking: blink.black }">
          <span class="pupil tiny" :style="pupilStyle(blackPos, -4, -4)" />
        </span>
      </div>
    </div>

    <div
      ref="orangeRef"
      class="char char-orange"
      :style="{ transform: isShowingPassword ? 'skewX(0deg)' : `skewX(${orangePos.bodySkew}deg)` }"
    >
      <div class="char-eyes pupil-row wide" :style="eyesStyle(82, 90, orangePos, 50, 85)">
        <span class="pupil dot" :style="pupilStyle(orangePos, -5, -4)" />
        <span class="pupil dot" :style="pupilStyle(orangePos, -5, -4)" />
      </div>
    </div>

    <div
      ref="yellowRef"
      class="char char-yellow"
      :style="{ transform: isShowingPassword ? 'skewX(0deg)' : `skewX(${yellowPos.bodySkew}deg)` }"
    >
      <div class="char-eyes pupil-row" :style="eyesStyle(52, 40, yellowPos, 20, 35)">
        <span class="pupil dot" :style="pupilStyle(yellowPos, -5, -4)" />
        <span class="pupil dot" :style="pupilStyle(yellowPos, -5, -4)" />
      </div>
      <div class="mouth" :style="eyesStyle(40, 88, yellowPos, 10, 88)" />
    </div>
  </div>
</template>
