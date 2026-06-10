(function () {
  "use strict";

  const DEFAULT_CONFIG = {
    stage: "#stage",
    inputs: [],
    passwordInput: null,
    passwordToggle: null,
    reducedMotionClass: "is-reduced-motion",
    typingDuration: 700
  };

  const CHARACTER_CONFIG = {
    purple: {
      id: "char-purple",
      cls: "char-purple",
      pupilOnly: false,
      baseEyes: { x: 45, y: 40 },
      eyeGap: "2rem",
      eyes: [
        { eyeW: 18, eyeH: 18, pupilW: 7, pupilH: 7, eyeColor: "#fff", pupilColor: "#2d2d2d" },
        { eyeW: 18, eyeH: 18, pupilW: 7, pupilH: 7, eyeColor: "#fff", pupilColor: "#2d2d2d" }
      ],
      reactions: {
        pointerFollow: { pointerSkew: { divisor: 38, max: 11, weight: 1 } },
        typing: { pointerSkew: { divisor: 52, max: 7, weight: 0.65 }, skewOffset: -7, translateX: 32, height: 430 },
        passwordHidden: { pointerSkew: { divisor: 64, max: 5, weight: 0.45 }, skewOffset: -10, translateX: 42, height: 440 },
        passwordVisible: { eyes: { x: 20, y: 35 }, look: { x: -4, y: -4 }, height: 400 },
        peerLook: { eyes: { x: 55, y: 65 }, look: { x: 3, y: 4 } }
      }
    },
    black: {
      id: "char-black",
      cls: "char-black",
      pupilOnly: false,
      baseEyes: { x: 26, y: 32 },
      eyeGap: "1.5rem",
      eyes: [
        { eyeW: 16, eyeH: 16, pupilW: 6, pupilH: 6, eyeColor: "#fff", pupilColor: "#2d2d2d" },
        { eyeW: 16, eyeH: 16, pupilW: 6, pupilH: 6, eyeColor: "#fff", pupilColor: "#2d2d2d" }
      ],
      reactions: {
        typing: { skewMultiplier: 1.3 },
        passwordHidden: { skewMultiplier: 1.5 },
        passwordVisible: { eyes: { x: 10, y: 28 }, look: { x: -4, y: -4 } },
        peerLook: { skewOffset: 10, translateX: 20, eyes: { x: 32, y: 12 }, look: { x: 0, y: -4 } }
      }
    },
    orange: {
      id: "char-orange",
      cls: "char-orange",
      pupilOnly: true,
      baseEyes: { x: 82, y: 90 },
      eyeGap: "2rem",
      eyes: [
        { pupilW: 12, pupilH: 12, pupilColor: "#2d2d2d" },
        { pupilW: 12, pupilH: 12, pupilColor: "#2d2d2d" }
      ],
      reactions: {
        passwordVisible: { eyes: { x: 50, y: 85 }, look: { x: -5, y: -4 } }
      }
    },
    yellow: {
      id: "char-yellow",
      cls: "char-yellow",
      pupilOnly: true,
      baseEyes: { x: 52, y: 40 },
      mouth: { x: 40, y: 88 },
      eyeGap: "1.5rem",
      eyes: [
        { pupilW: 12, pupilH: 12, pupilColor: "#2d2d2d" },
        { pupilW: 12, pupilH: 12, pupilColor: "#2d2d2d" }
      ],
      reactions: {
        passwordVisible: { eyes: { x: 20, y: 35 }, look: { x: -5, y: -4 }, mouth: { x: 10, y: 88 } }
      }
    }
  };

  function mount(options) {
    const config = Object.assign({}, DEFAULT_CONFIG, options || {});
    const stage = document.querySelector(config.stage);

    if (!stage) {
      return null;
    }

    const scene = createScene(stage, config);
    scene.init();
    return scene.api;
  }

  function createScene(stage, config) {
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const state = {
      pointer: { x: 0, y: 0, inside: false, hasMoved: false },
      smoothPointer: { x: 0, y: 0 },
      focusedField: null,
      password: { length: 0, visible: false },
      interaction: "idle",
      reducedMotion: reduceMotionQuery.matches,
      desktopVisible: desktopQuery.matches,
      viewportActive: !document.hidden,
      peerLookUntil: 0,
      typingUntil: 0,
      blinks: { purple: false, black: false },
      purplePeeking: false
    };

    const elements = {};
    const timers = {
      animationFrame: 0,
      blink: [],
      peerLook: 0,
      peekStart: 0,
      peekEnd: 0
    };

    function init() {
      stage.classList.toggle(config.reducedMotionClass, state.reducedMotion);
      buildCharacters();
      initPointerPosition();
      bindEvents();
      updatePasswordState();
      startBlinkTimers();
      startAnimation();
    }

    function buildCharacters() {
      stage.innerHTML = "";

      Object.keys(CHARACTER_CONFIG).forEach((key) => {
        const character = CHARACTER_CONFIG[key];
        const root = document.createElement("div");
        root.className = "char " + character.cls;
        root.id = character.id;
        root.dataset.character = key;

        const eyes = document.createElement("div");
        eyes.className = "char-eyes";
        eyes.style.left = character.baseEyes.x + "px";
        eyes.style.top = character.baseEyes.y + "px";
        eyes.style.gap = character.eyeGap;

        character.eyes.forEach((eyeConfig) => {
          const pupil = document.createElement("div");
          pupil.className = "pupil";
          pupil.style.width = eyeConfig.pupilW + "px";
          pupil.style.height = eyeConfig.pupilH + "px";
          pupil.style.background = eyeConfig.pupilColor;

          if (character.pupilOnly) {
            eyes.appendChild(pupil);
            return;
          }

          const eyeball = document.createElement("div");
          eyeball.className = "eyeball";
          eyeball.style.width = eyeConfig.eyeW + "px";
          eyeball.style.height = eyeConfig.eyeH + "px";
          eyeball.style.background = eyeConfig.eyeColor;
          eyeball.appendChild(pupil);
          eyes.appendChild(eyeball);
        });

        root.appendChild(eyes);

        if (character.mouth) {
          const mouth = document.createElement("div");
          mouth.className = "mouth";
          mouth.style.left = character.mouth.x + "px";
          mouth.style.top = character.mouth.y + "px";
          root.appendChild(mouth);
        }

        stage.appendChild(root);
        elements[key] = { root, eyes, mouth: root.querySelector(".mouth") };
      });
    }

    function bindEvents() {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerdown", handlePointerMove);
      window.addEventListener("mouseout", handlePointerLeave);
      document.addEventListener("visibilitychange", handleVisibilityChange);

      if (typeof reduceMotionQuery.addEventListener === "function") {
        reduceMotionQuery.addEventListener("change", handleReducedMotionChange);
        desktopQuery.addEventListener("change", handleDesktopChange);
      } else {
        reduceMotionQuery.addListener(handleReducedMotionChange);
        desktopQuery.addListener(handleDesktopChange);
      }

      resolveAll(config.inputs).forEach((input) => {
        input.addEventListener("focus", handleInputFocus);
        input.addEventListener("blur", handleInputBlur);
        input.addEventListener("input", handleInputChange);
      });

      const passwordInput = getElement(config.passwordInput);
      if (passwordInput) {
        passwordInput.addEventListener("input", handleInputChange);
      }

      const passwordToggle = getElement(config.passwordToggle);
      if (passwordToggle) {
        passwordToggle.addEventListener("click", () => {
          window.setTimeout(() => {
            markTyping();
            updatePasswordState();
          }, 0);
        });
      }
    }

    function handlePointerMove(event) {
      state.pointer.x = event.clientX;
      state.pointer.y = event.clientY;
      state.pointer.inside = event.clientX >= 0 &&
        event.clientX <= window.innerWidth &&
        event.clientY >= 0 &&
        event.clientY <= window.innerHeight;
      state.pointer.hasMoved = true;
    }

    function handlePointerLeave(event) {
      if (!event.relatedTarget && !event.toElement) {
        state.pointer.inside = false;
      }
    }

    function handleInputFocus(event) {
      state.focusedField = event.target.id || event.target.name || "input";
      state.peerLookUntil = performance.now() + 850;
    }

    function handleInputBlur(event) {
      if (state.focusedField === (event.target.id || event.target.name || "input")) {
        state.focusedField = null;
      }
    }

    function handleInputChange() {
      markTyping();
      updatePasswordState();
    }

    function markTyping() {
      state.typingUntil = performance.now() + config.typingDuration;
    }

    function handleVisibilityChange() {
      state.viewportActive = !document.hidden;
      if (state.viewportActive) {
        startAnimation();
      } else {
        stopAnimation();
      }
    }

    function handleReducedMotionChange(event) {
      state.reducedMotion = event.matches;
      stage.classList.toggle(config.reducedMotionClass, state.reducedMotion);
      clearPeekTimers();
    }

    function handleDesktopChange(event) {
      state.desktopVisible = event.matches;
      if (state.desktopVisible) {
        startAnimation();
      } else {
        stopAnimation();
      }
    }

    function updatePasswordState() {
      const passwordInput = getElement(config.passwordInput);
      if (!passwordInput) return;

      state.password.length = passwordInput.value.length;
      state.password.visible = passwordInput.type === "text";

      if (!state.password.visible || state.password.length === 0) {
        state.purplePeeking = false;
        clearPeekTimers();
      }
    }

    function deriveInteraction(now) {
      const isTyping = now < state.typingUntil;
      const passwordFocused = isPasswordFocused();

      if (state.reducedMotion) return "reducedMotion";
      if (state.password.length > 0 && state.password.visible) return "passwordVisible";
      if (isTyping && passwordFocused && state.password.length > 0 && !state.password.visible) return "passwordHidden";
      if (isTyping && state.focusedField) return "typing";
      if (state.pointer.hasMoved) return "pointerFollow";
      if (now < state.peerLookUntil) return "peerLook";
      return "idle";
    }

    function isPasswordFocused() {
      const passwordInput = getElement(config.passwordInput);
      if (!passwordInput || !state.focusedField) return false;
      return state.focusedField === (passwordInput.id || passwordInput.name || "input");
    }

    function startAnimation() {
      if (timers.animationFrame || !state.viewportActive || !state.desktopVisible) return;
      timers.animationFrame = requestAnimationFrame(renderFrame);
    }

    function stopAnimation() {
      cancelAnimationFrame(timers.animationFrame);
      timers.animationFrame = 0;
    }

    function renderFrame(now) {
      timers.animationFrame = 0;

      if (!state.viewportActive || !state.desktopVisible) return;

      state.interaction = deriveInteraction(now);
      updatePeekSchedule();
      renderCharacters(state.interaction);

      timers.animationFrame = requestAnimationFrame(renderFrame);
    }

    function renderCharacters(mode) {
      const target = state.pointer.hasMoved
        ? state.pointer
        : getStageCenter();

      state.smoothPointer.x += (target.x - state.smoothPointer.x) * 0.075;
      state.smoothPointer.y += (target.y - state.smoothPointer.y) * 0.075;

      Object.keys(CHARACTER_CONFIG).forEach((key) => {
        renderCharacter(key, mode);
      });
    }

    function renderCharacter(key, mode) {
      const character = CHARACTER_CONFIG[key];
      const element = elements[key];
      if (!element) return;

      const pos = calcFacePosition(element.root);
      const reaction = character.reactions[mode] || {};
      const baseHeight = getBaseHeight(key);
      const transform = getTransform(key, pos, reaction, mode);
      const eyes = getEyesPosition(character, pos, reaction, mode);
      const look = getLookVector(key, reaction, mode);

      element.root.style.height = (reaction.height || baseHeight) + "px";
      element.root.style.transform = transform;
      element.eyes.style.left = eyes.x + "px";
      element.eyes.style.top = eyes.y + "px";

      renderEyes(key, character, element, look, pos, mode);
      renderMouth(character, element, reaction, pos, mode);
    }

    function getTransform(key, pos, reaction, mode) {
      if (mode === "reducedMotion") return "none";

      let skew = pos.bodySkew;
      if (reaction.pointerSkew) {
        skew = getPointerSkew(pos, reaction);
      }
      if (typeof reaction.skewMultiplier === "number") {
        skew *= reaction.skewMultiplier;
      }
      if (typeof reaction.skewOffset === "number") {
        skew += reaction.skewOffset;
      }
      if (mode === "passwordVisible" && (key === "purple" || key === "black" || key === "orange" || key === "yellow")) {
        skew = 0;
      }

      const translateX = reaction.translateX || 0;
      return "skewX(" + skew + "deg)" + (translateX ? " translateX(" + translateX + "px)" : "");
    }

    function getEyesPosition(character, pos, reaction, mode) {
      if (mode === "reducedMotion") {
        return character.baseEyes;
      }

      if (reaction.eyes) {
        return reaction.eyes;
      }

      return {
        x: character.baseEyes.x + pos.faceX,
        y: character.baseEyes.y + pos.faceY
      };
    }

    function getLookVector(key, reaction, mode) {
      if (mode === "reducedMotion") return { x: 0, y: 0 };

      if (key === "purple" && mode === "passwordVisible" && state.purplePeeking) {
        return { x: 4, y: 5 };
      }

      return reaction.look || null;
    }

    function renderEyes(key, character, element, look, pos, mode) {
      const isBlinking = state.blinks[key] && mode !== "reducedMotion";

      if (character.pupilOnly) {
        element.eyes.querySelectorAll(".pupil").forEach((pupil) => {
          const forceLook = key === "yellow" && !look
            ? { x: 0, y: clamp(pos.faceY * 0.6, -3, 3) }
            : look;

          movePupil(pupil, forceLook);

          if (key === "orange" && state.purplePeeking && mode === "passwordVisible") {
            pupil.style.width = "12px";
            pupil.style.height = "8px";
          } else {
            pupil.style.width = "12px";
            pupil.style.height = "12px";
          }
        });
        return;
      }

      element.eyes.querySelectorAll(".eyeball").forEach((eyeball) => {
        const normalHeight = key === "purple" ? 18 : 16;
        eyeball.style.height = isBlinking ? "2px" : normalHeight + "px";

        const pupil = eyeball.querySelector(".pupil");
        if (pupil && !isBlinking) {
          movePupil(pupil, look);
        }
      });
    }

    function renderMouth(character, element, reaction, pos, mode) {
      if (!character.mouth || !element.mouth) return;

      if (mode === "reducedMotion") {
        element.mouth.style.left = character.mouth.x + "px";
        element.mouth.style.top = character.mouth.y + "px";
        return;
      }

      if (reaction.mouth) {
        element.mouth.style.left = reaction.mouth.x + "px";
        element.mouth.style.top = reaction.mouth.y + "px";
        return;
      }

      element.mouth.style.left = character.mouth.x + pos.faceX + "px";
      element.mouth.style.top = character.mouth.y + pos.faceY + "px";
    }

    function calcFacePosition(element) {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 3;
      const dx = state.smoothPointer.x - centerX;
      const dy = state.smoothPointer.y - centerY;

      return {
        pointerDx: dx,
        faceX: clamp(dx / 20, -15, 15),
        faceY: clamp(dy / 30, -10, 10),
        bodySkew: clamp(-dx / 25, -8, 8)
      };
    }

    function getPointerSkew(pos, reaction) {
      const pointerSkew = reaction.pointerSkew;
      if (!pointerSkew) return pos.bodySkew;

      const divisor = pointerSkew.divisor || 48;
      const max = pointerSkew.max || 8;
      const weight = pointerSkew.weight || 1;
      return clamp(-pos.pointerDx / divisor, -max, max) * weight;
    }

    function movePupil(pupil, forceLook) {
      if (forceLook) {
        pupil.style.transform = "translate(" + forceLook.x + "px, " + forceLook.y + "px)";
        return;
      }

      const rect = pupil.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = state.smoothPointer.x - centerX;
      const dy = state.smoothPointer.y - centerY;
      const distance = Math.min(Math.sqrt(dx * dx + dy * dy), 5);
      const angle = Math.atan2(dy, dx);

      pupil.style.transform = "translate(" +
        Math.cos(angle) * distance + "px, " +
        Math.sin(angle) * distance + "px)";
    }

    function updatePeekSchedule() {
      if (state.interaction !== "passwordVisible" || state.purplePeeking || timers.peekStart) {
        return;
      }

      timers.peekStart = window.setTimeout(() => {
        timers.peekStart = 0;
        if (state.interaction !== "passwordVisible") return;

        state.purplePeeking = true;
        timers.peekEnd = window.setTimeout(() => {
          state.purplePeeking = false;
          timers.peekEnd = 0;
        }, 750);
      }, randomBetween(2000, 4200));
    }

    function startBlinkTimers() {
      scheduleBlink("purple");
      scheduleBlink("black");
    }

    function scheduleBlink(key) {
      const timer = window.setTimeout(() => {
        if (!state.reducedMotion && state.viewportActive) {
          state.blinks[key] = true;
          window.setTimeout(() => {
            state.blinks[key] = false;
          }, 140);
        }

        scheduleBlink(key);
      }, randomBetween(3000, 7000));

      timers.blink.push(timer);
    }

    function clearPeekTimers() {
      window.clearTimeout(timers.peekStart);
      window.clearTimeout(timers.peekEnd);
      timers.peekStart = 0;
      timers.peekEnd = 0;
    }

    function destroy() {
      stopAnimation();
      clearPeekTimers();
      timers.blink.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerMove);
      window.removeEventListener("mouseout", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      if (typeof reduceMotionQuery.removeEventListener === "function") {
        reduceMotionQuery.removeEventListener("change", handleReducedMotionChange);
        desktopQuery.removeEventListener("change", handleDesktopChange);
      } else {
        reduceMotionQuery.removeListener(handleReducedMotionChange);
        desktopQuery.removeListener(handleDesktopChange);
      }
    }

    function getStageCenter() {
      const rect = stage.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }

    function initPointerPosition() {
      const center = getStageCenter();
      state.pointer.x = center.x;
      state.pointer.y = center.y;
      state.smoothPointer.x = center.x;
      state.smoothPointer.y = center.y;
    }

    function getBaseHeight(key) {
      return {
        purple: 400,
        black: 310,
        orange: 200,
        yellow: 230
      }[key];
    }

    const api = {
      destroy,
      getState: () => JSON.parse(JSON.stringify(state))
    };

    return { init, api };
  }

  function getElement(selectorOrElement) {
    if (!selectorOrElement) return null;
    if (selectorOrElement instanceof Element) return selectorOrElement;
    return document.querySelector(selectorOrElement);
  }

  function resolveAll(items) {
    return (items || []).reduce((result, item) => {
      if (!item) return result;

      if (item instanceof Element) {
        result.push(item);
        return result;
      }

      document.querySelectorAll(item).forEach((element) => result.push(element));
      return result;
    }, []);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  window.CharacterScene = { mount };
})();
